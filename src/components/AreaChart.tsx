import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

type Props = {
  values: number[];
  height: number;
  /** Where the highest and lowest values sit, as fractions of the height from the top. */
  topInset: number;
  bottomInset: number;
  /** Radius of the two bottom corners of the filled area. */
  bottomRadius?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Smooth area chart with the soft green fade used by "24 hour trend" and
 * "City Emissions vs Target". The fill colours are sampled from the design.
 */
export function AreaChart({ values, height, topInset, bottomInset, bottomRadius = 0, style }: Props) {
  const [width, setWidth] = useState(0);
  const id = `area-${Math.round(height)}-${values.length}`;

  let path = '';
  let peak = height * topInset;
  if (width > 0 && values.length > 1) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const yTop = height * topInset;
    const yBottom = height * bottomInset;
    const points = values.map((value, index) => ({
      x: (index / (values.length - 1)) * width,
      y: yBottom - ((value - min) / span) * (yBottom - yTop),
    }));
    peak = Math.min(...points.map((point) => point.y));

    // Catmull-Rom spline through the points, expressed as cubic Béziers.
    path = `M0 ${height} L${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[Math.max(i - 1, 0)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(i + 2, points.length - 1)];
      const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
      const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
      path += ` C${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    }
    path += ` L${width} ${height} Z`;
  }

  return (
    <View
      style={[{ height, overflow: 'hidden', borderBottomLeftRadius: bottomRadius, borderBottomRightRadius: bottomRadius }, style]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {path !== '' && (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={id} x1={0} y1={peak} x2={0} y2={height} gradientUnits="userSpaceOnUse">
              <Stop offset={0} stopColor="#CDF0C8" />
              <Stop offset={0.5} stopColor="#E9F4E8" />
              <Stop offset={1} stopColor="#FFFFFF" />
            </LinearGradient>
          </Defs>
          <Path d={path} fill={`url(#${id})`} />
        </Svg>
      )}
    </View>
  );
}
