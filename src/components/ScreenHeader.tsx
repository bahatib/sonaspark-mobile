import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowIcon } from '@/components/icons';
import { Txt } from '@/components/Txt';
import { useTopInset } from '@/lib/useTopInset';
import { colors, DESIGN_STATUS_BAR } from '@/theme';

type Props = {
  title: string;
  /** Position of the header in the 440pt design frame: its top, its left and where the title starts. */
  top: number;
  left: number;
  titleLeft?: number;
};

/** Back button and title used by every screen after onboarding. */
export function ScreenHeader({ title, top, left, titleLeft = 141 }: Props) {
  const topInset = useTopInset();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));

  return (
    <View style={[styles.row, { marginTop: topInset + top - DESIGN_STATUS_BAR, marginLeft: left }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8} onPress={goBack} style={styles.back}>
        <ArrowIcon direction="left" size={32} />
      </Pressable>
      <Txt variant="heading3" numberOfLines={1} style={{ marginLeft: titleLeft - 50 }}>
        {title}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 50, flexDirection: 'row', alignItems: 'center' },
  back: { width: 50, height: 50, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
