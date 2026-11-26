import { View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Polyline } from 'react-native-svg';
import CartLineGroup from '@assets/icons/nav/cart-line-group.svg';
import CartSolidBody from '@assets/icons/nav/cart-solid-body.svg';
import CartSolidDot from '@assets/icons/nav/cart-solid-dot.svg';
import CartSolidHandle from '@assets/icons/nav/cart-solid-handle.svg';
import HomeLine from '@assets/icons/nav/home-line.svg';
import HomeSolid from '@assets/icons/nav/home-solid.svg';
import ProfileLine from '@assets/icons/nav/profile-line.svg';
import ProfileSolid from '@assets/icons/nav/profile-solid.svg';
import SaleLine from '@assets/icons/nav/sale-line.svg';
import SaleSolid from '@assets/icons/nav/sale-solid.svg';
import SearchLine from '@assets/icons/nav/search-line.svg';
import SearchSolidGroup from '@assets/icons/nav/search-solid-group.svg';
import { colors } from '@/theme';

/* ----------------------------------------------------------------------------
 * Navigation bar icons: the SVGs exported from the Figma "Navigation Bar"
 * component, laid out exactly as in the component (24 × 24 boxes).
 * -------------------------------------------------------------------------- */

const box = { width: 24, height: 24 } as const;

function CartLine() {
  return (
    <View style={box}>
      <CartLineGroup style={{ position: 'absolute', left: 2, top: 1.04 }} />
    </View>
  );
}

function SearchSolid() {
  return (
    <View style={box}>
      <SearchSolidGroup style={{ position: 'absolute', left: 3, top: 2 }} />
    </View>
  );
}

function CartSolid() {
  return (
    <View style={box}>
      <CartSolidBody style={{ position: 'absolute', left: 3, top: 8.5 }} />
      <View
        style={{
          position: 'absolute', left: 2, top: 4.53, width: 20, height: 5.469,
          borderRadius: 3, borderWidth: 1.5, borderColor: colors.darkGreen, backgroundColor: colors.darkGreen,
        }}
      />
      <CartSolidHandle style={{ position: 'absolute', left: 4.885, top: 1.045 }} />
      <CartSolidDot style={{ position: 'absolute', left: 9.75, top: 13.518 }} />
    </View>
  );
}

export const navIcons = {
  home: { line: () => <HomeLine />, solid: () => <HomeSolid /> },
  alerts: { line: () => <SearchLine />, solid: () => <SearchSolid /> },
  toolkits: { line: () => <SaleLine />, solid: () => <SaleSolid /> },
  policy: { line: () => <CartLine />, solid: () => <CartSolid /> },
  profile: { line: () => <ProfileLine />, solid: () => <ProfileSolid /> },
} as const;

/* ----------------------------------------------------------------------------
 * Library icons named in the Figma layers, drawn from the libraries' own paths:
 * IconPark "local-two" and "down" (48 × 48 grid, 4pt stroke) and the Feather
 * arrows used by the "Arrow left" / "Arrow right" components.
 * -------------------------------------------------------------------------- */

type IconProps = { size?: number; color?: string };

export function PinIcon({ size = 24, color = colors.darkGreen }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M24 44C24 44 39 32 39 19C39 10.7157 32.2843 4 24 4C15.7157 4 9 10.7157 9 19C9 32 24 44 24 44Z"
        stroke={color} strokeWidth={4} strokeLinejoin="round"
      />
      <Path
        d="M24 25C27.3137 25 30 22.3137 30 19C30 15.6863 27.3137 13 24 13C20.6863 13 18 15.6863 18 19C18 22.3137 20.6863 25 24 25Z"
        stroke={color} strokeWidth={4} strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronDownIcon({ size = 24, color = colors.darkGreen }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path d="M36 18L24 30L12 18" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ArrowIcon({ direction, size = 32, color = colors.darkGreen }: IconProps & { direction: 'left' | 'right' }) {
  // Stroke measured from the design: about 2pt at the rendered size.
  const strokeWidth = (2 * 24) / size;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1={direction === 'left' ? 19 : 5} y1={12} x2={direction === 'left' ? 5 : 19} y2={12}
        stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Polyline points={direction === 'left' ? '12 19 5 12 12 5' : '12 5 19 12 12 19'}
        stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/* ----------------------------------------------------------------------------
 * PROVISIONAL icons. These two glyphs live inside Figma components whose vector
 * assets could not be exported yet; they are redrawn here from the design
 * screenshots and must be replaced by the real exports (see README, "Pending
 * design assets"). Every use goes through these two components.
 * -------------------------------------------------------------------------- */

function hexagon(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    return `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`;
  }).join(' ');
}

/** The linked-hexagons icon of the weather rows ("simple" component). */
export function WeatherIcon({ color = colors.darkGreen }: { color?: string }) {
  return (
    <Svg width={28} height={24} viewBox="0 0 28 24" fill="none">
      <Polygon points={hexagon(8.06, 9, 7)} stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Polygon points={hexagon(19.94, 15, 7)} stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

/** The glyph inside the round badge of alert and toolkit cards. */
export function HazardGlyph({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
      <Path d="M5.2 6.2A8.2 8.2 0 1 0 16.8 6.2" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M7.9 9.6A4.4 4.4 0 1 0 14.1 9.6" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Line x1={11} y1={3} x2={11} y2={11.5} stroke={color} strokeWidth={3.2} strokeLinecap="round" />
      <Circle cx={11} cy={12.2} r={0.4} fill={color} />
    </Svg>
  );
}
