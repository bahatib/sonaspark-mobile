import * as Location from 'expo-location';
import { api } from './api';
import type { Locations } from './types';
import { refetchQuery, setQueryData } from './useQuery';

export type PositionResult = 'updated' | 'unchanged' | 'denied' | 'unavailable';

/** Positions are rounded to this grid (about 1 km) on the phone: the exact position never leaves it. */
const CELL_DEGREES = 0.01;
const snap = (value: number) => Math.round(Math.round(value / CELL_DEGREES) * CELL_DEGREES * 100) / 100;

let lastCell: string | null = null;

/**
 * Tell the API which area the phone is in, so the dashboard and alerts follow the user.
 * `ask` shows the system permission prompt if the user has not answered it yet.
 */
export async function syncPosition(ask: boolean): Promise<PositionResult> {
  try {
    let permission = await Location.getForegroundPermissionsAsync();
    if (!permission.granted && ask && permission.canAskAgain) permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return 'denied';

    // A recent fix is enough and is instant; otherwise ask for a coarse, battery-friendly one.
    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000 })) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    const latitude = snap(position.coords.latitude);
    const longitude = snap(position.coords.longitude);

    const cell = `${latitude},${longitude}`;
    if (cell === lastCell) return 'unchanged';
    setQueryData('/locations', await api<Locations>('PUT', '/me/position', { latitude, longitude }));
    lastCell = cell;
    await Promise.all([refetchQuery('/dashboard'), refetchQuery('/pollutants')]);
    return 'updated';
  } catch {
    return 'unavailable';
  }
}

/** Forget the last area sent (after the account is erased). */
export function resetPosition() {
  lastCell = null;
}
