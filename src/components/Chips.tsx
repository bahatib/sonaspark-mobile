import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Txt } from '@/components/Txt';
import { colors, fonts } from '@/theme';

type Props = {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Left edge of the first chip in the design frame. */
  left: number;
};

/** Horizontally scrolling filter chips (Hazard Alerts and ToolKits). */
export function Chips({ options, value, onChange, left }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingLeft: left }]}
    >
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[styles.chip, selected && styles.selected]}
          >
            <Txt style={styles.label}>{option}</Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  content: { gap: 4, paddingRight: 16 },
  chip: {
    height: 40, paddingHorizontal: 19, borderRadius: 20, borderWidth: 1, borderColor: colors.lightGreen,
    alignItems: 'center', justifyContent: 'center',
  },
  selected: { backgroundColor: colors.lightGreen },
  label: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20 },
});
