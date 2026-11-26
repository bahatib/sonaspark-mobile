import type { TextStyle } from 'react-native';

/** Colour styles defined on the "Design System" page of the Figma file. */
export const colors = {
  lightGreen: '#ADF1A3',
  darkGreen: '#052E1E',
  peach: '#FFF6E5',
  white: '#FFFFFF',
  black: '#000000',
} as const;

/** Air-quality state colours used by the dashboard gauge. */
export const aqiColors = {
  good: '#34C759',
  moderate: '#FF8D28',
  risk: '#FF383C',
} as const;

export const fonts = {
  light: 'Epilogue_300Light',
  regular: 'Epilogue_400Regular',
  medium: 'Epilogue_500Medium',
  semiBold: 'Epilogue_600SemiBold',
  bold: 'Epilogue_700Bold',
} as const;

/**
 * Text styles from the Figma design system. Styles without a lineHeight use the
 * font's natural line height, which is what Figma's "Auto" (100%) resolves to.
 */
export const typography = {
  heading1: { fontFamily: fonts.bold, fontSize: 32 },
  heading2: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 32 },
  heading3: { fontFamily: fonts.semiBold, fontSize: 24 },
  heading4: { fontFamily: fonts.semiBold, fontSize: 20 },
  heading5: { fontFamily: fonts.medium, fontSize: 18 },
  heading6: { fontFamily: fonts.medium, fontSize: 16 },
  bodyLarge: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 30 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20 },
  bodySmall: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 15 },
  buttonLarge: { fontFamily: fonts.bold, fontSize: 16 },
  button: { fontFamily: fonts.bold, fontSize: 14 },
  label: { fontFamily: fonts.medium, fontSize: 12 },
  helper: { fontFamily: fonts.regular, fontSize: 12 },
  caption: { fontFamily: fonts.light, fontSize: 10 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

/** The Figma frames are 440 × 956 with a 42pt status bar. */
export const DESIGN_WIDTH = 440;
export const DESIGN_STATUS_BAR = 42;
