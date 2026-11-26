import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { HazardGlyph } from '@/components/icons';
import { Txt } from '@/components/Txt';
import { aqiColors, colors } from '@/theme';

const RED = aqiColors.risk;

/** Round badge at the left of alert and toolkit cards. */
export function Badge({ tone, size = 34 }: { tone: 'alert' | 'guide'; size?: number }) {
  const alert = tone === 'alert';
  return (
    <View style={[styles.badge, { width: size, height: size, backgroundColor: alert ? colors.peach : colors.lightGreen }]}>
      <HazardGlyph color={alert ? RED : colors.darkGreen} />
    </View>
  );
}

/** Figma component "Alert": 109pt white card with title, two-line body and severity. */
export function AlertCard({ title, body, meta, onPress }: { title: string; body: string; meta: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.alert}>
      <Badge tone="alert" />
      <View style={styles.alertText}>
        <Txt variant="heading6" color={colors.black} numberOfLines={1}>{title}</Txt>
        <Txt variant="bodySmall" color={colors.black} numberOfLines={2} style={styles.alertBody}>{body}</Txt>
        <Txt variant="caption" color={RED} style={styles.alertMeta}>{meta}</Txt>
      </View>
    </Pressable>
  );
}

/** Figma component "sources": 76pt white card with a title and an optional red caption. */
export function SourceCard({ title, caption, captionColor = RED, readable = false, onPress, style }: {
  title: string; caption?: string; captionColor?: string;
  /** Use the larger helper text for captions that carry information rather than a category tag. */
  readable?: boolean;
  onPress?: () => void; style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.source, style]}>
      <Badge tone="guide" />
      <View style={[styles.sourceText, caption === undefined && styles.sourceCentered]}>
        <Txt variant="heading6" color={colors.black} numberOfLines={1}>{title}</Txt>
        {caption !== undefined && (
          <Txt variant={readable ? 'helper' : 'caption'} color={captionColor} numberOfLines={1} style={readable ? styles.sourceNote : styles.sourceCaption}>
            {caption}
          </Txt>
        )}
      </View>
    </Pressable>
  );
}

function formatValue(value: number | null) {
  if (value === null) return '–';
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** Figma component "pollutant card": 195 × 104 green card. Outlined when not selected. */
export function PollutantCard({ name, value, unit, description, selected = true, onPress, style }: {
  name: string; value: number | null; unit: string; description: string;
  selected?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked: selected } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.pollutant, !selected && styles.pollutantOff, style]}
    >
      <Txt variant="bodyLarge" numberOfLines={1}>{name}</Txt>
      <Txt variant="heading4" numberOfLines={1} style={styles.pollutantValue}>{formatValue(value)} {unit}</Txt>
      <Txt variant="bodySmall" numberOfLines={1} style={styles.pollutantNote}>{description}</Txt>
    </Pressable>
  );
}

type Stat = { value: string; label: string };

function StatTile({ stat, style, valueStyle, labelStyle }: { stat: Stat; style: ViewStyle; valueStyle: ViewStyle; labelStyle: ViewStyle }) {
  return (
    <LinearGradient colors={['#E3F4CE', colors.lightGreen]} style={[styles.stat, style]}>
      <Txt variant="heading1" style={[styles.statText, valueStyle]}>{stat.value}</Txt>
      <Txt variant="bodyLarge" style={[styles.statText, labelStyle]}>{stat.label}</Txt>
    </LinearGradient>
  );
}

/** One tall and two short gradient tiles (Policy and Profile screens). */
export function StatTiles({ main, top, bottom }: { main: Stat; top: Stat; bottom: Stat }) {
  return (
    <View style={styles.stats}>
      <StatTile stat={main} style={styles.statMain} valueStyle={{ left: 21, top: 198 }} labelStyle={{ left: 21, top: 240 }} />
      <View style={styles.statColumn}>
        <StatTile stat={top} style={{ height: 136 }} valueStyle={{ left: 13, top: 59 }} labelStyle={{ left: 15, top: 96 }} />
        <StatTile stat={bottom} style={{ height: 135 }} valueStyle={{ left: 11, top: 51 }} labelStyle={{ left: 12, top: 93 }} />
      </View>
    </View>
  );
}

/** White rounded surface used by the chart, profile and feedback cards. */
export function Surface({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  badge: { borderRadius: 100, alignItems: 'center', justifyContent: 'center' },

  alert: { height: 109, borderRadius: 20, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', paddingLeft: 10, paddingRight: 12 },
  alertText: { flex: 1, marginLeft: 11, alignSelf: 'flex-start', paddingTop: 18 },
  alertBody: { marginTop: 7.5 },
  alertMeta: { marginTop: 6.5 },

  source: { height: 76, borderRadius: 10, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', paddingLeft: 10, paddingRight: 12 },
  sourceText: { flex: 1, marginLeft: 11, alignSelf: 'flex-start', paddingTop: 20 },
  sourceCentered: { alignSelf: 'center', paddingTop: 0 },
  sourceCaption: { marginTop: 7 },
  sourceNote: { marginTop: 5 },

  pollutant: { width: 195, height: 104, borderRadius: 10, backgroundColor: colors.lightGreen, paddingHorizontal: 10, paddingTop: 10, borderWidth: 0 },
  pollutantOff: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.lightGreen, paddingHorizontal: 9, paddingTop: 9 },
  pollutantValue: { marginTop: 6 },
  pollutantNote: { marginTop: 10.5 },

  stats: { flexDirection: 'row', gap: 12 },
  statMain: { flex: 1, height: 282 },
  statColumn: { flex: 1, gap: 11 },
  stat: { borderRadius: 20, overflow: 'hidden' },
  statText: { position: 'absolute' },

  surface: { backgroundColor: colors.white, borderRadius: 20 },
});
