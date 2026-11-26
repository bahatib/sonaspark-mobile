import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from './api';
import { readJson, removeKeysStartingWith, writeJson } from './storage';

/**
 * Responses saved on the device outlive the app code that wrote them. Bump this whenever a
 * response type in types.ts changes shape, so a screen never renders a response saved by an
 * older build (which would be missing the new fields).
 */
const CACHE_VERSION = 2;
const CACHE_PREFIX = 'sonapark.cache';
const cacheKey = (path: string) => `${CACHE_PREFIX}.v${CACHE_VERSION}:${path}`;

// Free the space taken by responses saved under earlier versions.
void removeKeysStartingWith(CACHE_PREFIX, cacheKey(''));

const memory = new Map<string, unknown>();
const listeners = new Map<string, Set<(value: unknown) => void>>();

function publish(path: string, value: unknown) {
  memory.set(path, value);
  void writeJson(cacheKey(path), value);
  listeners.get(path)?.forEach((listener) => listener(value));
}

/** Replace the cached response for `path`, updating every screen that shows it. */
export function setQueryData<T>(path: string, value: T) {
  publish(path, value);
}

/** Drop everything cached in memory (after the account is erased). */
export function clearQueries() {
  memory.clear();
}

/** Fetch `path` again and update every screen that shows it. */
export async function refetchQuery(path: string): Promise<void> {
  try {
    publish(path, await api('GET', path));
  } catch {
    // Keep showing the last known data.
  }
}

type QueryState<T> = {
  data: T | undefined;
  error: string | null;
  /** HTTP status of the last failed request (0 when the server could not be reached). */
  errorStatus: number | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

/**
 * GET `path` from the API. The last response is kept on the device, so screens open
 * instantly and keep working offline (the "Offline Guide" promise from onboarding).
 * Pass `null` to skip fetching.
 */
export function useQuery<T>(path: string | null): QueryState<T> {
  const [data, setData] = useState<T | undefined>(() => (path ? (memory.get(path) as T | undefined) : undefined));
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(path !== null && !memory.has(path));
  const current = useRef(path);
  current.current = path;

  const refresh = useCallback(async () => {
    if (!path) return;
    try {
      const fresh = await api<T>('GET', path);
      publish(path, fresh);
      if (current.current === path) {
        setError(null);
        setErrorStatus(null);
      }
    } catch (cause) {
      if (current.current === path) {
        setError(cause instanceof Error ? cause.message : 'Something went wrong.');
        setErrorStatus(cause instanceof ApiError ? cause.status : 0);
      }
    } finally {
      if (current.current === path) setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    if (!path) {
      setData(undefined);
      setLoading(false);
      return;
    }
    let active = true;
    const listener = (value: unknown) => active && setData(value as T);
    const set = listeners.get(path) ?? new Set();
    set.add(listener);
    listeners.set(path, set);

    setData(memory.get(path) as T | undefined);
    setLoading(!memory.has(path));
    if (!memory.has(path)) {
      void readJson<T>(cacheKey(path)).then((cached) => {
        if (active && cached !== null && !memory.has(path)) {
          memory.set(path, cached);
          setData(cached);
          setLoading(false);
        }
      });
    }
    void refresh();

    return () => {
      active = false;
      set.delete(listener);
    };
  }, [path, refresh]);

  return { data, error, errorStatus, loading, refresh };
}
