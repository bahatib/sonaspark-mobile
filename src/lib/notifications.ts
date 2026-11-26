import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { AppState, Platform } from 'react-native';
import { api } from './api';
import { readJson, writeJson } from './storage';

/**
 * How messages reach this phone:
 *   push    - the server sends them; they arrive even when the app is closed
 *   local   - the app collects them and shows them itself (Expo Go, or no push project yet)
 *   denied  - notifications are turned off for SonaPark in the phone's settings
 *   unknown - the user has not been asked yet
 */
export type NotificationStatus = 'push' | 'local' | 'denied' | 'unknown';

type Message = { id: number; kind: string; title: string; body: string; alertId: number | null };

const CHANNEL = 'alerts';
const ASKED_KEY = 'sonapark.notificationsAsked';
const COLLECT_EVERY_MS = 5 * 60_000;
const isWeb = Platform.OS === 'web';

let status: NotificationStatus = 'unknown';
const listeners = new Set<(status: NotificationStatus) => void>();

function setStatus(next: NotificationStatus) {
  status = next;
  listeners.forEach((listener) => listener(next));
}

export function getNotificationStatus() {
  return status;
}

export function onNotificationStatus(listener: (status: NotificationStatus) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function openFromMessage(data: { alertId?: number | null } | undefined) {
  if (data?.alertId) router.navigate({ pathname: '/(tabs)/alerts', params: { open: String(data.alertId) } });
  else router.navigate('/(tabs)');
}

let channelReady: Promise<boolean> | null = null;

/**
 * Create the Android "Hazard alerts" channel. Some environments (Expo Go in particular) reject
 * channel options, so try the full set, then the bare minimum, and report whether a channel exists.
 * Without one, notifications go through the system's default channel instead of being dropped.
 */
async function createChannel(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const basic = { name: 'Hazard alerts', importance: Notifications.AndroidImportance.HIGH };
  for (const options of [{ ...basic, vibrationPattern: [0, 250, 250, 250], lightColor: '#ADF1A3' }, basic]) {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL, options);
      return true;
    } catch {
      // Try the simpler options, then give up on a custom channel.
    }
  }
  return false;
}

async function show({ title, body, alertId, kind }: Message) {
  if (isWeb) {
    const notification = new Notification(title, { body });
    notification.onclick = () => openFromMessage({ alertId });
    return;
  }
  const hasChannel = channelReady ? await channelReady : false;
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: 'default', data: { alertId, kind } },
    trigger: hasChannel ? { channelId: CHANNEL } : null,
  });
}

/** Fetch the messages waiting for this phone and show them. Does nothing unless allowed. */
export async function collectNotifications() {
  if (status !== 'local' && status !== 'push') return;
  try {
    const { notifications } = await api<{ notifications: Message[] }>('POST', '/notifications/collect');
    for (const message of notifications) await show(message);
  } catch {
    // Offline: the messages stay on the server and are collected next time.
  }
}

async function permissionGranted(ask: boolean): Promise<boolean | null> {
  if (isWeb) {
    if (typeof Notification === 'undefined') return false;
    if (Notification.permission === 'default' && ask) await Notification.requestPermission();
    return Notification.permission === 'default' ? null : Notification.permission === 'granted';
  }
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && ask && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
  if (permission.granted) return true;
  return permission.canAskAgain ? null : false;
}

/** Register for server push where the build supports it; otherwise the app collects messages itself. */
async function registerForPush(): Promise<boolean> {
  if (isWeb) return false;
  const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
  const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  // Expo Go on Android cannot receive remote push; a project id is needed to obtain a token.
  if (!projectId || (inExpoGo && Platform.OS === 'android')) return false;
  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await api('PUT', '/me/push-token', { token });
    return true;
  } catch {
    return false;
  }
}

/**
 * Make notifications work on this phone. `ask` shows the system prompt if the user
 * has not answered it yet.
 */
export async function enableNotifications(ask: boolean): Promise<NotificationStatus> {
  try {
    const granted = await permissionGranted(ask);
    if (granted === null) setStatus('unknown');
    else if (!granted) setStatus('denied');
    else setStatus((await registerForPush()) ? 'push' : 'local');
  } catch {
    setStatus('unknown');
  }
  if (status === 'local' || status === 'push') void collectNotifications();
  return status;
}

/** Ask once, the first time the dashboard has something to show. Later launches only refresh the state. */
export async function enableNotificationsOnFirstRun() {
  const asked = (await readJson<boolean>(ASKED_KEY)) === true;
  if (!asked) await writeJson(ASKED_KEY, true);
  return enableNotifications(!asked);
}

/** "Send a test notification": returns how it was delivered. */
export async function sendTestNotification(): Promise<NotificationStatus> {
  const current = await enableNotifications(true);
  if (current !== 'push' && current !== 'local') return current;
  const { notifications } = await api<{ pushed: boolean; notifications: Message[] }>('POST', '/notifications/test');
  for (const message of notifications) await show(message);
  return current;
}

let configured = false;

/** Call once when the app starts: how notifications look, what tapping one does, and regular collection. */
export function configureNotifications() {
  if (configured) return;
  configured = true;

  if (!isWeb) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
    });
    channelReady = createChannel();
    Notifications.addNotificationResponseReceivedListener((response) => {
      openFromMessage(response.notification.request.content.data as { alertId?: number | null });
    });
  }

  // Pick up waiting messages when the app opens, when it returns to the foreground, and regularly while open.
  void enableNotifications(false);
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void enableNotifications(false);
  });
  setInterval(() => void collectNotifications(), COLLECT_EVERY_MS);
}
