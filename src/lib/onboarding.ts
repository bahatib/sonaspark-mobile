import { readJson, writeJson } from './storage';

const KEY = 'sonapark.onboarded';

export async function hasOnboarded(): Promise<boolean> {
  return (await readJson<boolean>(KEY)) === true;
}

export async function markOnboarded(): Promise<void> {
  await writeJson(KEY, true);
}
