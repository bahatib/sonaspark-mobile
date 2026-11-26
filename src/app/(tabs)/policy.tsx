import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { AreaChart } from '@/components/AreaChart';
import { SourceCard, StatTiles, Surface } from '@/components/cards';
import { DetailSheet } from '@/components/DetailSheet';
import { NAV_BAR_CLEARANCE } from '@/components/NavBar';
import { PillButton } from '@/components/PillButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { Txt } from '@/components/Txt';
import { api } from '@/lib/api';
import { track } from '@/lib/analytics';
import type { PolicyOverview, PolicySummary } from '@/lib/types';
import { useQuery } from '@/lib/useQuery';
import { colors, typography } from '@/theme';

const STATUS_LABEL: Record<string, string> = { adopted: 'Adopted', in_review: 'In Review', proposed: 'Proposed' };

/** Policy ("policy" frames): figures, emissions against target, latest summaries and community feedback. */
export default function Policy() {
  const { data, loading, error, refresh } = useQuery<PolicyOverview>('/policy');
  const [opened, setOpened] = useState<PolicySummary | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const submit = async () => {
    setSending(true);
    setNote(null);
    try {
      await api('POST', '/policy/feedback', { message });
      track('feedback_submit', '/policy');
      setMessage('');
      setNote('Thank you. Your feedback was sent.');
    } catch (cause) {
      setNote(cause instanceof Error ? cause.message : 'Could not send your feedback.');
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <ScreenHeader title="Policy" top={59} left={19} />
        {!data ? (
          <StateView loading={loading} error={error} onRetry={() => void refresh()} />
        ) : (
          <>
            <View style={styles.tiles}>
              <StatTiles
                main={{ value: String(data.stats.policies), label: 'Policies' }}
                top={{ value: String(data.stats.inReview), label: 'In Review' }}
                bottom={{ value: String(data.stats.adopted), label: 'Adopted' }}
              />
            </View>

            <Surface style={styles.emissions}>
              <Txt color={colors.black} style={styles.emissionsTitle}>City Emissions vs Target</Txt>
              <Txt variant="heading4" color={colors.black} style={styles.change}>{data.emissions.changePercent}%</Txt>
              <AreaChart
                values={data.emissions.points.map((point) => point.value)}
                height={97}
                topInset={13 / 97}
                bottomInset={72 / 97}
                style={styles.chart}
              />
            </Surface>

            <Txt variant="heading6" color={colors.black} style={styles.sectionTitle}>Latest Summaries</Txt>
            <View style={styles.summaries}>
              {data.summaries.map((summary) => (
                <SourceCard
                  key={summary.id}
                  title={summary.title}
                  caption={summary.category}
                  onPress={() => {
                    track('policy_open', '/policy', { id: summary.id });
                    setOpened(summary);
                    setSheetOpen(true);
                  }}
                />
              ))}
            </View>

            <Surface style={styles.feedback}>
              <Txt variant="heading6">Community Feedback</Txt>
              <Txt variant="bodySmall" color={colors.black} style={styles.feedbackHint}>
                Tell decision-makers what your neighbourhood needs
              </Txt>
              <TextInput
                accessibilityLabel="Your feedback"
                multiline
                maxLength={2000}
                value={message}
                onChangeText={setMessage}
                textAlignVertical="top"
                style={styles.input}
              />
              <PillButton
                label="Submit"
                textColor={colors.black}
                disabled={sending || message.trim().length < 3}
                onPress={() => void submit()}
                style={styles.submit}
              />
              {note !== null && <Txt variant="helper" color={colors.black} style={styles.note}>{note}</Txt>}
            </Surface>
          </>
        )}
      </ScrollView>

      <DetailSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        tone="guide"
        title={opened?.title ?? ''}
        caption={opened ? `${opened.category} - ${STATUS_LABEL[opened.status] ?? opened.status}` : ''}
        body={opened?.summary ?? ''}
        listTitle=""
        items={[]}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },
  content: { paddingBottom: NAV_BAR_CLEARANCE },
  tiles: { marginTop: 27, marginLeft: 19, marginRight: 11 },
  emissions: { height: 208, marginTop: 20, marginLeft: 19, marginRight: 11 },
  emissionsTitle: { position: 'absolute', left: 18, top: 17 },
  change: { position: 'absolute', left: 13, top: 52 },
  chart: { position: 'absolute', left: 13, right: 17, top: 89 },
  sectionTitle: { marginTop: 20, marginLeft: 19 },
  summaries: { marginTop: 14.5, marginLeft: 14, marginRight: 15, gap: 6 },
  feedback: { marginTop: 19, marginLeft: 14, marginRight: 15, paddingTop: 25, paddingHorizontal: 14, paddingBottom: 8 },
  feedbackHint: { marginTop: 9.5 },
  input: {
    ...typography.body, color: colors.black, height: 165, marginTop: 20, marginHorizontal: 4, padding: 16,
    borderRadius: 20, borderWidth: 1, borderColor: '#F2F2F2', backgroundColor: colors.white,
  },
  submit: { height: 51, marginTop: 7, marginHorizontal: 4 },
  note: { marginTop: 8, marginHorizontal: 4, marginBottom: 6, textAlign: 'center' },
});
