import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { SourceCard, StatTiles, Surface } from '@/components/cards';
import { LocationSheet } from '@/components/LocationSheet';
import { NAV_BAR_CLEARANCE } from '@/components/NavBar';
import { ScreenHeader } from '@/components/ScreenHeader';
import { NameSheet, NotificationsSheet, PrivacySheet } from '@/components/SettingsSheets';
import { StateView } from '@/components/StateView';
import { Txt } from '@/components/Txt';
import type { Me } from '@/lib/types';
import { useQuery } from '@/lib/useQuery';
import { colors, fonts } from '@/theme';

type Sheet = 'name' | 'locations' | 'notifications' | 'privacy' | null;

/** Profile ("profile" frame). */
export default function Profile() {
  const { data, loading, error, refresh } = useQuery<Me>('/me');
  const [sheet, setSheet] = useState<Sheet>(null);

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <ScreenHeader title="Profile" top={57} left={18} />
        {!data ? (
          <StateView loading={loading} error={error} onRetry={() => void refresh()} />
        ) : (
          <>
            {/* No account is needed: the card shows a guest until the user chooses to add a name. */}
            <Pressable accessibilityRole="button" accessibilityLabel="Edit your name" onPress={() => setSheet('name')}>
              <Surface style={styles.identity}>
                <View style={styles.photo}>
                  <Avatar uri={data.user.avatarUrl} name={data.user.name || 'Guest'} />
                </View>
                <View style={styles.details}>
                  <Txt numberOfLines={1} color={NAVY} style={styles.name}>{data.user.name || 'Guest'}</Txt>
                  <Txt numberOfLines={1} color={NAVY} style={styles.email}>
                    {data.user.name ? 'No account needed' : 'Tap to add your name (optional)'}
                  </Txt>
                  <Txt numberOfLines={1} color={NAVY} style={styles.organization}>{data.user.organization}</Txt>
                </View>
              </Surface>
            </Pressable>

            <View style={styles.tiles}>
              <StatTiles
                main={{ value: String(data.stats.locations), label: 'Locations' }}
                top={{ value: String(data.stats.sensors), label: 'Sensors' }}
                bottom={{ value: `${data.stats.streakDays}d`, label: 'Streak' }}
              />
            </View>

            <SourceCard title="Saved Locations" onPress={() => setSheet('locations')} style={[styles.menu, { marginTop: 15, marginLeft: 16 }]} />
            <SourceCard title="Pollutant preferences" onPress={() => router.push('/pollutants')} style={[styles.menu, { marginTop: 6 }]} />
            <SourceCard title="Notifications" onPress={() => setSheet('notifications')} style={[styles.menu, { marginTop: 11 }]} />
            <SourceCard title="Privacy and Data" onPress={() => setSheet('privacy')} style={[styles.menu, { marginTop: 6, marginLeft: 14 }]} />
          </>
        )}
      </ScrollView>

      <NameSheet visible={sheet === 'name'} onClose={() => setSheet(null)} user={data?.user} />
      <LocationSheet manage visible={sheet === 'locations'} onClose={() => setSheet(null)} />
      <NotificationsSheet visible={sheet === 'notifications'} onClose={() => setSheet(null)} />
      <PrivacySheet visible={sheet === 'privacy'} onClose={() => setSheet(null)} />
    </View>
  );
}

const NAVY = '#1D2846';

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },
  content: { paddingBottom: NAV_BAR_CLEARANCE },
  identity: { height: 106, marginTop: 15, marginLeft: 16, marginRight: 13 },
  photo: { position: 'absolute', left: 25, top: 23 },
  details: { position: 'absolute', left: 109, right: 12, top: 23 },
  name: { fontFamily: fonts.light, fontSize: 18, lineHeight: 23 },
  email: { fontFamily: fonts.light, fontSize: 14, lineHeight: 18, marginTop: 5 },
  organization: { fontFamily: fonts.light, fontSize: 16, lineHeight: 18, marginTop: 5 },
  tiles: { marginTop: 15, marginLeft: 16, marginRight: 13 },
  menu: { marginLeft: 15, marginRight: 14 },
});
