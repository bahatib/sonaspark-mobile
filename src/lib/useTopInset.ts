import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DESIGN_STATUS_BAR } from '@/theme';

/**
 * Height reserved for the status bar. The design frames reserve 42pt; devices with a
 * taller status bar or notch get their real inset so content never sits underneath it.
 */
export function useTopInset(): number {
  return Math.max(useSafeAreaInsets().top, DESIGN_STATUS_BAR);
}
