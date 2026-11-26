import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ArrowIcon } from '@/components/icons';
import { PillButton } from '@/components/PillButton';
import { Txt } from '@/components/Txt';
import { track } from '@/lib/analytics';
import { markOnboarded } from '@/lib/onboarding';
import { useTopInset } from '@/lib/useTopInset';
import { colors, DESIGN_WIDTH } from '@/theme';

/** The three onboarding frames. Offsets are the positions measured in each 440 × 956 frame. */
const PAGES = [
  {
    title: 'Your Saved Location',
    body: 'Get instant air quality updates for your home, farm, or any place you choose.',
    image: require('@assets/illustrations/saved-location.png'),
    imageHeight: 440,
    gapAbove: 40,
    gapBelow: 76,
    textLeft: 26,
    textHeight: 163,
  },
  {
    title: 'Custom Pollutants',
    body: 'Track the pollutants that matter most to you, including dust, smoke, and harmful gases.',
    image: require('@assets/illustrations/custom-pollutants.png'),
    imageHeight: 329,
    gapAbove: 113,
    gapBelow: 113,
    textLeft: 22,
    textHeight: 164,
  },
  {
    title: 'Offline Guide',
    body: 'Access air quality tips and safety guides anytime, even without an internet connection.',
    image: require('@assets/illustrations/offline-guide.png'),
    imageHeight: 440,
    gapAbove: 74,
    gapBelow: 42,
    textLeft: 26,
    textHeight: 163,
  },
] as const;

function ArrowButton({ direction, onPress }: { direction: 'left' | 'right'; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === 'left' ? 'Previous' : 'Next'}
      onPress={onPress}
      style={styles.arrow}
    >
      <ArrowIcon direction={direction} size={40} />
    </Pressable>
  );
}

export default function Onboarding() {
  const topInset = useTopInset();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const page = PAGES[index];
  const isFirst = index === 0;
  const isLast = index === PAGES.length - 1;
  // Horizontal gaps in the header scale with the screen so the row fits narrower phones.
  const sx = (value: number) => (value * width) / DESIGN_WIDTH;

  const finish = async (how: 'completed' | 'skipped') => {
    track('onboarding_finished', '/onboarding', { how, page: index + 1 });
    await markOnboarded();
    router.replace('/(tabs)');
  };
  const next = () => (isLast ? void finish('completed') : setIndex(index + 1));
  const back = () => setIndex(index - 1);

  return (
    <View style={[styles.screen, { paddingTop: topInset + 40 }]}>
      {isFirst ? (
        <View style={[styles.header, { marginLeft: sx(142) }]}>
          <Txt variant="heading2">SonaPark</Txt>
          <View style={{ width: sx(90) }} />
          <ArrowButton direction="right" onPress={next} />
        </View>
      ) : (
        <View style={[styles.header, { marginLeft: sx(27) }]}>
          <ArrowButton direction="left" onPress={back} />
          <View style={{ width: sx(63) }} />
          <Txt variant="heading2">SonaPark</Txt>
          <View style={{ width: sx(67) }} />
          <ArrowButton direction="right" onPress={next} />
        </View>
      )}

      <View style={styles.art}>
        <View style={{ flexGrow: page.gapAbove }} />
        <Image
          source={page.image}
          contentFit="contain"
          style={{ width: (width * 417) / DESIGN_WIDTH, aspectRatio: 417 / page.imageHeight, flexShrink: 1 }}
        />
        <View style={{ flexGrow: page.gapBelow }} />
      </View>

      <View style={[styles.copy, { height: page.textHeight, marginLeft: page.textLeft }]}>
        <Txt variant="heading2">{page.title}</Txt>
        <Txt variant="bodyLarge" color={colors.black}>{page.body}</Txt>
      </View>

      <View style={[styles.actions, isLast && styles.actionsLast]}>
        {!isLast && (
          <Pressable accessibilityRole="button" hitSlop={16} onPress={() => void finish('skipped')}>
            <Txt variant="heading6" style={styles.skip}>Skip</Txt>
          </Pressable>
        )}
        <PillButton label={isLast ? 'Kick Off' : 'Next'} onPress={next} style={styles.next} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach, paddingBottom: 29 },
  header: { height: 60, flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 60, height: 60, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  art: { flex: 1, alignItems: 'center' },
  copy: { width: 387, maxWidth: '90%', gap: 20 },
  actions: { height: 66, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'center', width: 318, maxWidth: '86%' },
  actionsLast: { justifyContent: 'center' },
  skip: { textDecorationLine: 'underline' },
  next: { width: 134 },
});
