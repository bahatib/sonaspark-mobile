import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SourceCard } from '@/components/cards';
import { Chips } from '@/components/Chips';
import { DetailSheet } from '@/components/DetailSheet';
import { NAV_BAR_CLEARANCE } from '@/components/NavBar';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StateView } from '@/components/StateView';
import { track } from '@/lib/analytics';
import type { Toolkit, ToolkitDetail } from '@/lib/types';
import { useQuery } from '@/lib/useQuery';
import { colors } from '@/theme';

const FALLBACK_CATEGORIES = ['All', 'AQI', 'Heat', 'HeatWave', 'Storms'];

/** ToolKits ("Toolkit" frames). Opening a toolkit shows its steps, which stay available offline. */
export default function Toolkits() {
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState<number | null>(null);
  const [lastOpened, setLastOpened] = useState<Toolkit | null>(null);

  const categories = useQuery<{ categories: string[] }>('/categories');
  const list = useQuery<{ toolkits: Toolkit[] }>(`/toolkits?category=${encodeURIComponent(category)}`);
  const detail = useQuery<{ toolkit: ToolkitDetail }>(openId === null ? null : `/toolkits/${openId}`);

  const open = (toolkit: Toolkit) => {
    track('toolkit_open', '/toolkits', { id: toolkit.id, category: toolkit.category });
    setLastOpened(toolkit);
    setOpenId(toolkit.id);
  };
  const loaded = detail.data?.toolkit.id === lastOpened?.id ? detail.data?.toolkit : undefined;
  const shown = loaded ?? lastOpened;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="ToolKits" top={52} left={18.5} />
      <View style={styles.chips}>
        <Chips options={categories.data?.categories ?? FALLBACK_CATEGORIES} value={category} onChange={setCategory} left={16} />
      </View>
      <FlatList
        data={list.data?.toolkits ?? []}
        keyExtractor={(toolkit) => String(toolkit.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={list.data ? undefined : <StateView loading={list.loading} error={list.error} onRetry={() => void list.refresh()} />}
        renderItem={({ item }) => <SourceCard title={item.title} caption={item.category} onPress={() => open(item)} />}
      />
      <DetailSheet
        visible={openId !== null}
        onClose={() => setOpenId(null)}
        tone="guide"
        title={shown?.title ?? ''}
        caption={shown?.category ?? ''}
        body={shown?.summary ?? ''}
        listTitle="Steps"
        items={loaded?.steps ?? []}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },
  chips: { marginTop: 18 },
  list: { paddingTop: 18, paddingLeft: 18, paddingRight: 11, paddingBottom: NAV_BAR_CLEARANCE, gap: 8 },
});
