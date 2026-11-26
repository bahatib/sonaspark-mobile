import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { NAV_BAR_CLEARANCE } from '@/components/NavBar';
import { colors } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Keep the sheet's content clear of the floating navigation bar (true on tab screens). */
  aboveNavBar?: boolean;
  /** Fill most of the screen, so a text field at the top stays above the keyboard. */
  tall?: boolean;
};

/**
 * The sheet from the "alerts-details" frame: the screen dims (12% black) and a white
 * panel rises from the bottom. Rendered inside the screen so the navigation bar stays on top.
 */
export function BottomSheet({ visible, onClose, children, aboveNavBar = true, tall = false }: Props) {
  const { height } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, { toValue: visible ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [visible, progress]);

  return (
    <Animated.View pointerEvents={visible ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, { opacity: progress.interpolate({ inputRange: [0, 0.01, 1], outputRange: [0, 1, 1] }) }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.dim, { opacity: progress }]}>
        <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View
        style={[styles.sheet, { maxHeight: height * 0.8, minHeight: tall ? height * 0.8 : undefined, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height * 0.6, 0] }) }] }]}
      >
        <ScrollView bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: aboveNavBar ? NAV_BAR_CLEARANCE : 32 }}>
          {children}
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dim: { backgroundColor: 'rgba(0, 0, 0, 0.12)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.white },
});
