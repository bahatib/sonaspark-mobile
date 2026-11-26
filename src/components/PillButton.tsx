import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Txt } from '@/components/Txt';
import { colors } from '@/theme';

type Props = { label: string; onPress: () => void; disabled?: boolean; textColor?: string; style?: StyleProp<ViewStyle> };

/** The light-green rounded button (Get Started, Next, Kick Off, Submit). */
export function PillButton({ label, onPress, disabled, textColor = colors.darkGreen, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, style, (pressed || disabled) && styles.dimmed]}
    >
      <Txt variant="buttonLarge" color={textColor}>{label}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 66, borderRadius: 50, backgroundColor: colors.lightGreen, alignItems: 'center', justifyContent: 'center' },
  dimmed: { opacity: 0.7 },
});
