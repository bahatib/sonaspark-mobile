import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { navIcons } from '@/components/icons';
import { Txt } from '@/components/Txt';
import { colors } from '@/theme';

export type TabKey = keyof typeof navIcons;

const TABS: { key: TabKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'alerts', label: 'Alerts' },
  { key: 'toolkits', label: 'ToolKits' },
  { key: 'policy', label: 'Policy' },
  { key: 'profile', label: 'Profile' },
];

const WIDTH = 361;
const HEIGHT = 72;

/**
 * Left offsets of the five items for each active tab, copied from the variants of the
 * Figma "Navigation Bar" component. The active item is a pill with its own padding.
 */
const LAYOUT: Record<TabKey, { lefts: number[]; pill: { paddingLeft: number; paddingRight: number } }> = {
  home: { lefts: [16, 130.25, 188.5, 246.75, 305], pill: { paddingLeft: 8, paddingRight: 20 } },
  alerts: { lefts: [16, 74, 188.5, 246.75, 305], pill: { paddingLeft: 10, paddingRight: 10 } },
  toolkits: { lefts: [16, 74, 133, 246.75, 305], pill: { paddingLeft: 8, paddingRight: 17 } },
  policy: { lefts: [16, 74, 133, 191, 305], pill: { paddingLeft: 8, paddingRight: 30 } },
  profile: { lefts: [16, 74, 133, 191, 249], pill: { paddingLeft: 8, paddingRight: 16 } },
};

/** Distance from the bottom of the screen to the bar, as in the design frames. */
export const NAV_BAR_BOTTOM = 24;
/** Space scrollable content should leave free so its end is not hidden behind the bar. */
export const NAV_BAR_CLEARANCE = HEIGHT + NAV_BAR_BOTTOM + 20;

type Props = { active: TabKey; onSelect: (tab: TabKey) => void };

export function NavBar({ active, onSelect }: Props) {
  const { width } = useWindowDimensions();
  // The bar is 361pt wide in the design; shrink it uniformly on narrower phones.
  const scale = Math.min(1, (width - 24) / WIDTH);
  const { lefts, pill } = LAYOUT[active];

  return (
    <View pointerEvents="box-none" style={[styles.anchor, { bottom: NAV_BAR_BOTTOM }]}>
      <View style={[styles.bar, { transform: [{ scale }] }]} accessibilityRole="tablist">
        {TABS.map(({ key, label }, index) => {
          const selected = key === active;
          const Icon = navIcons[key][selected ? 'solid' : 'line'];
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              hitSlop={8}
              onPress={() => onSelect(key)}
              style={[styles.item, { left: lefts[index] }, selected ? [styles.pill, pill] : styles.button]}
            >
              <Icon />
              {selected && (
                <Txt variant="bodySmall" numberOfLines={1}>
                  {label}
                </Txt>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: { width: WIDTH, height: HEIGHT, borderRadius: 100, backgroundColor: colors.lightGreen, overflow: 'hidden' },
  item: { position: 'absolute', top: 15.5, flexDirection: 'row', alignItems: 'center' },
  button: { padding: 8 },
  pill: { gap: 4, paddingVertical: 8, borderRadius: 100, backgroundColor: colors.peach, justifyContent: 'center' },
});
