import { AppState } from 'react-native';
import { api } from './api';

type UsageEvent = { name: string; screen?: string; props?: Record<string, unknown>; at: string };

const FLUSH_AFTER_MS = 10_000;
const FLUSH_AT_COUNT = 20;
const MAX_QUEUED = 200;

let queue: UsageEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

async function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (queue.length === 0) return;
  const batch = queue.slice(0, 100);
  queue = queue.slice(batch.length);
  try {
    await api('POST', '/events', { events: batch });
  } catch {
    // Offline: keep the events (bounded) and try again with the next one.
    queue = [...batch, ...queue].slice(-MAX_QUEUED);
  }
}

/** Record a usage event for the admin dashboard. Events are sent in small batches. */
export function track(name: string, screen?: string, props?: Record<string, unknown>) {
  queue.push({ name, screen, props, at: new Date().toISOString() });
  if (queue.length >= FLUSH_AT_COUNT) void flush();
  else timer ??= setTimeout(() => void flush(), FLUSH_AFTER_MS);
}

AppState.addEventListener('change', (state) => {
  if (state !== 'active') void flush();
});
