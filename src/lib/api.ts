import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import { readJson, removeKeys, writeJson } from './storage';

const DEVICE_ID_KEY = 'sonapark.deviceId';
const TOKEN_KEY = 'sonapark.token';
const REQUEST_TIMEOUT_MS = 12_000;

/**
 * Where the API lives. Set EXPO_PUBLIC_API_URL for a deployed API. In development the Expo
 * dev server forwards /api/v1 to the API on the same computer (see metro.config.js), so the
 * app uses whatever address it loaded its bundle from: LAN, `--tunnel` or localhost.
 */
function resolveBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}/api/v1`;
  }
  const devServer = Constants.expoConfig?.hostUri ?? 'localhost:8081';
  // LAN and localhost dev servers speak http; tunnel hostnames are served over https.
  const isLocal = /^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?$/.test(devServer);
  return `${isLocal ? 'http' : 'https'}://${devServer}/api/v1`;
}

export const API_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** fetch that gives up after a while, so an unreachable API shows an error instead of loading forever. */
async function request(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    throw new ApiError(0, 'The SonaPark server did not respond. Check your connection and that the API is running.');
  } finally {
    clearTimeout(timer);
  }
}

let tokenPromise: Promise<string> | null = null;

async function registerDevice(): Promise<string> {
  let deviceId = await readJson<string>(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = Crypto.randomUUID();
    await writeJson(DEVICE_ID_KEY, deviceId);
  }
  const response = await request(`${API_URL}/auth/device`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      deviceId,
      platform: Platform.OS,
      appVersion: Constants.expoConfig?.version ?? '',
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, payload.error ?? 'Could not register this device.');
  const { token } = payload as { token: string };
  await writeJson(TOKEN_KEY, token);
  return token;
}

/** The device token, registering the device with the API the first time it is needed. */
function getToken(): Promise<string> {
  tokenPromise ??= readJson<string>(TOKEN_KEY)
    .then((stored) => stored ?? registerDevice())
    .catch((error) => {
      tokenPromise = null;
      throw error;
    });
  return tokenPromise;
}

async function send(method: string, path: string, body: unknown, token: string): Promise<Response> {
  return request(`${API_URL}${path}`, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export async function api<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<T> {
  let response = await send(method, path, body, await getToken());
  if (response.status === 401) {
    // The token is no longer valid (for example the database was reset): register again once.
    await removeKeys([TOKEN_KEY]);
    tokenPromise = registerDevice();
    response = await send(method, path, body, await tokenPromise);
  }
  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, payload.error ?? 'Request failed.');
  return payload as T;
}

/** Forget this device locally (used after the account is deleted). */
export async function resetSession(): Promise<void> {
  tokenPromise = null;
  await removeKeys([TOKEN_KEY, DEVICE_ID_KEY]);
}
