import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Txt } from '@/components/Txt';
import { AlertCard } from '@/components/cards';
import { Chips } from '@/components/Chips';
import { DetailSheet } from '@/components/DetailSheet';
import { NAV_BAR_CLEARANCE } from '@/components/NavBar';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { track } from '@/lib/analytics';
import type { Alert, AlertDetail } from '@/lib/types';
import { useQuery } from '@/lib/useQuery';
import { colors } from '@/theme';

const FALLBACK_CATEGORIES = ['All', 'AQI', 'Heat', 'HeatWave', 'Storms'];

/** Hazard Alerts ("alerts", "alerts-navbar" and "alerts-details" frames). */
export default function Alerts() {
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState<number | null>(null);
  const [shownId, setShownId] = useState<number | null>(null);
  const [lastOpened, setLastOpened] = useState<Alert | null>(null);
  const { open: openParam } = useLocalSearchParams<{ open?: string }>();

  const categories = useQuery<{ categories: string[] }>('/categories');
  const list = useQuery<{ alerts: Alert[] }>(`/alerts?category=${encodeURIComponent(category)}`);
  const detail = useQuery<{ alert: AlertDetail }>(openId === null ? null : `/alerts/${openId}`);

  const open = (alert: Alert) => {
    track('alert_open', '/alerts', { id: alert.id, category: alert.category });
    setLastOpened(alert);
    setShownId(alert.id);
    setOpenId(alert.id);
  };

  // Arriving from a tapped notification: open that alert's details.
  useEffect(() => {
    const id = Number(openParam);
    if (!openParam || !Number.isInteger(id)) return;
    track('alert_open', '/alerts', { id, from: 'notification' });
    setShownId(id);
    setOpenId(id);
    router.setParams({ open: undefined });
    void list.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openParam]);
  // Keep the sheet filled while it slides away or while the details are still loading.
  const loaded = detail.data?.alert.id === shownId ? detail.data?.alert : undefined;
  const shown = loaded ?? (lastOpened?.id === shownId ? lastOpened : null);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Hazard Alerts" top={63} left={29} titleLeft={120} />
      <View style={styles.chips}>
        <Chips options={categories.data?.categories ?? FALLBACK_CATEGORIES} value={category} onChange={setCategory} left={19} />
      </View>
      <FlatList
        data={list.data?.alerts ?? []}
        keyExtractor={(alert) => String(alert.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          list.data ? (
            <Txt variant="bodySmall" color={colors.black} style={styles.empty}>
              No hazard alerts near your places right now. Alerts appear here when the forecast, a station or your
              neighbours signal a risk.
            </Txt>
          ) : (
            <StateView loading={list.loading} error={list.error} onRetry={() => void list.refresh()} />
          )
        }
        renderItem={({ item }) => (
          <AlertCard title={item.title} body={item.body} meta={`${item.severity} - ${item.category}`} onPress={() => open(item)} />
        )}
      />
      <DetailSheet
        visible={openId !== null}
        onClose={() => setOpenId(null)}
        tone="alert"
        title={shown?.title ?? ''}
        caption={shown ? `${shown.severity} - ${shown.category}` : ''}
        body={shown?.body ?? ''}
        listTitle="Recommended Actions"
        items={loaded?.recommendedActions ?? []}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },
  chips: { marginTop: 31 },
  list: { paddingTop: 13, paddingLeft: 15, paddingRight: 14, paddingBottom: NAV_BAR_CLEARANCE, gap: 8 },
  empty: { marginTop: 40, marginHorizontal: 24, textAlign: 'center', lineHeight: 20 },
});
