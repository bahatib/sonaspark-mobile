import AsyncStorage from '@react-native-async-storage/async-storage';

/** JSON helpers over AsyncStorage that never throw: storage problems must not break a screen. */
export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore: the value is simply not cached.
  }
}

export async function removeKeys(keys: string[]): Promise<void> {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch {
    // Ignore.
  }
}

/** Remove every stored key that starts with `prefix`, except those that start with `keep`. */
export async function removeKeysStartingWith(prefix: string, keep: string): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const stale = keys.filter((key) => key.startsWith(prefix) && !key.startsWith(keep));
    if (stale.length > 0) await AsyncStorage.multiRemove(stale);
  } catch {
    // Ignore.
  }
}
