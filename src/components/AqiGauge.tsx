import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { Txt } from '@/components/Txt';
import { aqiColors, colors, fonts } from '@/theme';
import type { AqiLevel } from '@/lib/types';

const WIDTH = 189;
const HEIGHT = 184;
const STROKE = 14;
const RX = (WIDTH - STROKE) / 2;
const RY = (HEIGHT - STROKE) / 2;
/** The coloured arc starts just right of the bottom of the ring and runs clockwise, as drawn in Figma. */
const START_DEGREES = 86;

function pointAt(degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return { x: WIDTH / 2 + RX * Math.cos(radians), y: HEIGHT / 2 + RY * Math.sin(radians) };
}

type Props = { value: number; max: number; level: AqiLevel; label: string };

/** The AQI ring on the dashboard card (Figma "Frame 22", 189 × 184). */
export function AqiGauge({ value, max, level, label }: Props) {
  const color = aqiColors[level];
  const fraction = Math.max(0, Math.min(1, value / max));
  const sweep = fraction * 360;
  const start = pointAt(START_DEGREES);
  const end = pointAt(START_DEGREES + Math.min(sweep, 359.9));
  const arc = `M${start.x} ${start.y} A${RX} ${RY} 0 ${sweep > 180 ? 1 : 0} 1 ${end.x} ${end.y}`;

  return (
    <View style={styles.box} accessibilityRole="image" accessibilityLabel={`Air quality index ${value}, ${label}`}>
      <Svg width={WIDTH} height={HEIGHT} style={StyleSheet.absoluteFill}>
        <Ellipse cx={WIDTH / 2} cy={HEIGHT / 2} rx={RX} ry={RY} stroke={colors.white} strokeWidth={STROKE} fill="none" />
        {fraction > 0 && <Path d={arc} stroke={color} strokeWidth={STROKE} strokeLinecap="round" fill="none" />}
      </Svg>
      <Txt variant="heading6" color={color} style={[styles.text, { top: 52 }]}>AQI</Txt>
      <Txt variant="heading1" color={color} style={[styles.text, { top: 82 }]}>{value}</Txt>
      <Txt variant="heading6" color={color} style={[styles.text, styles.label, { top: 119 }]}>{label}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: WIDTH, height: HEIGHT },
  text: { position: 'absolute', left: 0, right: 0, textAlign: 'center' },
  label: { fontFamily: fonts.regular },
});
