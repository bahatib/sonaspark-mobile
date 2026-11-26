import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { PillButton } from '@/components/PillButton';
import { Txt } from '@/components/Txt';
import { useTopInset } from '@/lib/useTopInset';
import { colors, DESIGN_WIDTH } from '@/theme';

/** "first screen-v1": the welcome screen with the Get Started button. */
export default function Welcome() {
  const topInset = useTopInset();
  const { width } = useWindowDimensions();

  return (
    <View style={[styles.screen, { paddingTop: topInset + 54 }]}>
      <Txt variant="heading2" style={styles.brand}>SonaPark</Txt>

      {/* The illustration keeps its place between the title and the text; the gaps flex on other screen sizes. */}
      <View style={styles.art}>
        <View style={{ flexGrow: 54 }} />
        <Image
          source={require('@assets/illustrations/welcome.png')}
          contentFit="contain"
          style={{ width: (width * 417) / DESIGN_WIDTH, aspectRatio: 417 / 440, flexShrink: 1 }}
        />
        <View style={{ flexGrow: 76 }} />
      </View>

      <View style={styles.copy}>
        <Txt variant="heading2">Know your air. Protect your family.</Txt>
        <Txt variant="bodyLarge">Real‑time air quality and climate alerts for your village.</Txt>
      </View>

      <PillButton label="Get Started" onPress={() => router.push('/onboarding')} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach, paddingBottom: 30 },
  brand: { textAlign: 'center' },
  art: { flex: 1, alignItems: 'center' },
  copy: { height: 162, marginLeft: 29, marginRight: 20, gap: 20 },
  button: { marginLeft: 19, marginRight: 27 },
});
