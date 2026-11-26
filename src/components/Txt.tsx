import { Text, type TextProps } from 'react-native';
import { colors, typography, type TypographyVariant } from '@/theme';

type Props = TextProps & {
  variant?: TypographyVariant;
  color?: string;
};

/** Text in one of the design system's type styles. */
export function Txt({ variant = 'body', color = colors.darkGreen, style, ...rest }: Props) {
  return <Text {...rest} style={[typography[variant], { color }, style]} />;
}
