import { FlatList, StyleSheet, View } from 'react-native';
import { PollutantCard } from '@/components/cards';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { api } from '@/lib/api';
import { track } from '@/lib/analytics';
import type { Pollutant } from '@/lib/types';
import { refetchQuery, setQueryData, useQuery } from '@/lib/useQuery';
import { colors } from '@/theme';

type Response = { pollutants: Pollutant[] };

/**
 * "pollutant selection" frame: every pollutant for the current location. Tapping a card
 * tracks or stops tracking it (filled = tracked, shown on the dashboard).
 */
export default function Pollutants() {
  const { data, loading, error, refresh } = useQuery<Response>('/pollutants');

  const toggle = async (code: string) => {
    if (!data) return;
    const next = data.pollutants.map((pollutant) => (pollutant.code === code ? { ...pollutant, selected: !pollutant.selected } : pollutant));
    setQueryData<Response>('/pollutants', { pollutants: next });
    track('pollutant_toggle', '/pollutants', { code });
    try {
      const saved = await api<Response>('PUT', '/me/pollutants', { codes: next.filter((p) => p.selected).map((p) => p.code) });
      setQueryData('/pollutants', saved);
      await refetchQuery('/dashboard');
    } catch {
      setQueryData('/pollutants', data);
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Pollutants" top={76} left={18} />
      <FlatList
        data={data?.pollutants ?? []}
        numColumns={2}
        keyExtractor={(pollutant) => pollutant.code}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={data ? undefined : <StateView loading={loading} error={error} onRetry={() => void refresh()} />}
        renderItem={({ item }) => (
          <PollutantCard
            name={item.name}
            value={item.value}
            unit={item.unit}
            description={item.description}
            selected={item.selected}
            onPress={() => void toggle(item.code)}
            style={styles.card}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },
  grid: { paddingTop: 17, paddingLeft: 11, paddingRight: 17, paddingBottom: 40, gap: 8 },
  row: { gap: 22 },
  card: { flex: 1, width: undefined },
});
