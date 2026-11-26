import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { PillButton } from '@/components/PillButton';
import { Txt } from '@/components/Txt';
import { api } from '@/lib/api';
import { track } from '@/lib/analytics';
import type { CommunityReports } from '@/lib/types';
import { refetchQuery, useQuery } from '@/lib/useQuery';
import { colors, fonts } from '@/theme';

type Props = { visible: boolean; onClose: () => void };

/**
 * "What do you see around you?" Neighbours' eyes fill the gaps between monitoring stations:
 * a report is anonymous, tied only to the 1 km area, and three of them alert everyone nearby.
 */
export function ReportSheet({ visible, onClose }: Props) {
  const { data } = useQuery<{ types: { type: string; label: string }[] }>('/reports/types');
  const [choice, setChoice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const send = async () => {
    if (!choice) return;
    setSending(true);
    setNote(null);
    try {
      const { community } = await api<{ community: CommunityReports }>('POST', '/reports', { type: choice });
      track('report_sent', '/', { type: choice });
      const people = community.reports.find((entry) => entry.type === choice)?.people ?? 1;
      setNote(people > 1 ? `Thank you. ${people} people nearby have reported this.` : 'Thank you. You are the first to report this nearby.');
      setChoice(null);
      await Promise.all([refetchQuery('/dashboard'), refetchQuery('/alerts?category=All')]);
    } catch (cause) {
      setNote(cause instanceof Error ? cause.message : 'Your report could not be sent.');
    } finally {
      setSending(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={() => { setNote(null); onClose(); }}>
      <Txt variant="heading6" color={colors.black} style={styles.title}>What do you see around you?</Txt>
      <Txt variant="bodySmall" color={colors.black} style={styles.hint}>
        Your report is anonymous. When three neighbours report the same thing, everyone nearby is alerted.
      </Txt>
      <View style={styles.chips}>
        {(data?.types ?? []).map(({ type, label }) => {
          const selected = type === choice;
          return (
            <Pressable
              key={type}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setChoice(selected ? null : type)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Txt style={styles.chipLabel}>{label}</Txt>
            </Pressable>
          );
        })}
      </View>
      <PillButton label="Send report" textColor={colors.black} disabled={!choice || sending} onPress={() => void send()} style={styles.send} />
      {note !== null && <Txt variant="helper" color={colors.black} style={styles.note}>{note}</Txt>}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 24, marginLeft: 21, textDecorationLine: 'underline' },
  hint: { marginTop: 10, marginHorizontal: 21, lineHeight: 18 },
  chips: { marginTop: 16, marginHorizontal: 21, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { height: 40, paddingHorizontal: 19, borderRadius: 20, borderWidth: 1, borderColor: colors.lightGreen, alignItems: 'center', justifyContent: 'center' },
  chipSelected: { backgroundColor: colors.lightGreen },
  chipLabel: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 20 },
  send: { height: 51, marginTop: 18, marginHorizontal: 21 },
  note: { marginTop: 10, marginHorizontal: 21, textAlign: 'center' },
});
