import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { PillButton } from '@/components/PillButton';
import { Txt } from '@/components/Txt';
import { api, resetSession } from '@/lib/api';
import {
  enableNotifications, getNotificationStatus, onNotificationStatus, sendTestNotification, type NotificationStatus,
} from '@/lib/notifications';
import { resetPosition } from '@/lib/position';
import { removeKeys } from '@/lib/storage';
import type { Me, NotificationSettings, User } from '@/lib/types';
import { clearQueries, refetchQuery, setQueryData, useQuery } from '@/lib/useQuery';
import { aqiColors, colors, typography } from '@/theme';

type SheetProps = { visible: boolean; onClose: () => void };

const NOTIFICATIONS: { key: keyof NotificationSettings; label: string }[] = [
  { key: 'hazardAlerts', label: 'Hazard alerts for my locations' },
  { key: 'dailySummary', label: 'Daily air quality summary' },
  { key: 'policyUpdates', label: 'Policy updates' },
];

const STATUS_TEXT: Record<NotificationStatus, string> = {
  push: 'Notifications are on. Alerts reach this phone even when SonaPark is closed.',
  local: 'Notifications are on. Alerts are shown while SonaPark is open or running in the background.',
  denied: 'Notifications are turned off for SonaPark in your phone settings.',
  unknown: 'Allow notifications to be warned about hazards near your places.',
};

/** Profile → Notifications: which messages the user wants, whether the phone allows them, and a test. */
export function NotificationsSheet({ visible, onClose }: SheetProps) {
  const { data } = useQuery<{ settings: NotificationSettings }>(visible ? '/me/notifications' : null);
  const [status, setStatus] = useState<NotificationStatus>(getNotificationStatus());
  const [testNote, setTestNote] = useState<string | null>(null);

  useEffect(() => onNotificationStatus(setStatus), []);
  useEffect(() => {
    if (visible) {
      setTestNote(null);
      void enableNotifications(false);
    }
  }, [visible]);

  const test = async () => {
    setTestNote(null);
    try {
      const result = await sendTestNotification();
      setTestNote(result === 'push' || result === 'local' ? 'Sent. It should appear within a few seconds.' : null);
    } catch {
      setTestNote('The test could not be sent. Check your connection.');
    }
  };

  const toggle = async (key: keyof NotificationSettings, value: boolean) => {
    if (!data) return;
    setQueryData('/me/notifications', { settings: { ...data.settings, [key]: value } });
    // Turning a message on is the moment to ask the phone for permission.
    if (value) void enableNotifications(true);
    try {
      setQueryData('/me/notifications', await api('PUT', '/me/notifications', { [key]: value }));
    } catch {
      setQueryData('/me/notifications', data);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Txt variant="heading6" color={colors.black} style={styles.title}>Notifications</Txt>
      {NOTIFICATIONS.map(({ key, label }) => (
        <View key={key} style={styles.row}>
          <Txt style={styles.rowLabel}>{label}</Txt>
          <Switch
            accessibilityLabel={label}
            value={data?.settings[key] ?? false}
            disabled={!data}
            onValueChange={(value) => void toggle(key, value)}
            trackColor={{ false: '#E0D8C9', true: colors.lightGreen }}
            thumbColor={colors.darkGreen}
          />
        </View>
      ))}

      <Txt variant="bodySmall" color={colors.black} style={styles.status}>{STATUS_TEXT[status]}</Txt>
      {status === 'denied' && Platform.OS !== 'web' ? (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void Linking.openSettings()} style={styles.link}>
          <Txt variant="heading6" style={styles.underlined}>Open phone settings</Txt>
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void test()} style={styles.link}>
          <Txt variant="heading6" style={styles.underlined}>Send a test notification</Txt>
        </Pressable>
      )}
      {testNote !== null && <Txt variant="helper" color={colors.black} style={styles.testNote}>{testNote}</Txt>}
    </BottomSheet>
  );
}

/** Profile card → optional name and village or organisation. Nothing here is required. */
export function NameSheet({ visible, onClose, user }: SheetProps & { user: User | undefined }) {
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(user?.name ?? '');
      setOrganization(user?.organization ?? '');
    }
  }, [visible, user]);

  const save = async () => {
    setSaving(true);
    try {
      await api<Me>('PATCH', '/me', { name, organization });
      await Promise.all([refetchQuery('/me'), refetchQuery('/dashboard')]);
      onClose();
    } catch {
      // Leave the sheet open so the user can try again.
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} tall>
      <Txt variant="heading6" color={colors.black} style={styles.title}>Your name</Txt>
      <Txt variant="bodySmall" color={colors.black} style={styles.paragraph}>
        Optional. SonaPark needs no account; a name only personalises your greeting.
      </Txt>
      <TextInput accessibilityLabel="Your name" placeholder="Your name" placeholderTextColor="#8A938D" value={name} onChangeText={setName} maxLength={80} style={styles.field} />
      <TextInput accessibilityLabel="Village, school or organisation" placeholder="Village, school or organisation" placeholderTextColor="#8A938D" value={organization} onChangeText={setOrganization} maxLength={80} style={styles.field} />
      <PillButton label="Save" textColor={colors.black} disabled={saving} onPress={() => void save()} style={styles.save} />
    </BottomSheet>
  );
}

/** Profile → Privacy and Data: what is stored and a way to erase it. */
export function PrivacySheet({ visible, onClose }: SheetProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const erase = async () => {
    setBusy(true);
    try {
      await api('DELETE', '/me');
      await resetSession();
      await removeKeys(['sonapark.onboarded']);
      clearQueries();
      resetPosition();
      router.replace('/');
    } catch {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={() => { setConfirming(false); onClose(); }}>
      <Txt variant="heading6" color={colors.black} style={styles.title}>Privacy and Data</Txt>
      <Txt variant="bodySmall" color={colors.black} style={styles.paragraph}>
        SonaPark works without an account. It stores the area you are in (rounded to about 1 km, never your exact
        position), your saved places and pollutant choices, the reports and feedback you send, and anonymous usage
        statistics that help improve the app. Your name is optional. Nothing is shared with third parties.
      </Txt>
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => (confirming ? void erase() : setConfirming(true))} style={styles.erase}>
        <Txt variant="heading6" color={aqiColors.risk} style={styles.underlined}>
          {confirming ? 'Tap again to permanently delete everything' : 'Delete my data'}
        </Txt>
      </Pressable>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 24, marginLeft: 21, marginBottom: 14, textDecorationLine: 'underline' },
  row: { minHeight: 44, marginHorizontal: 21, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowLabel: { flex: 1 },
  paragraph: { marginHorizontal: 21, lineHeight: 18 },
  erase: { marginTop: 18, marginLeft: 21, alignSelf: 'flex-start' },
  underlined: { textDecorationLine: 'underline' },
  status: { marginTop: 14, marginHorizontal: 21, lineHeight: 18 },
  link: { marginTop: 12, marginLeft: 21, alignSelf: 'flex-start' },
  testNote: { marginTop: 8, marginHorizontal: 21 },
  field: {
    ...typography.body, color: colors.black, height: 48, marginTop: 12, marginHorizontal: 21, paddingHorizontal: 16,
    borderRadius: 24, borderWidth: 1, borderColor: colors.lightGreen, backgroundColor: colors.white,
  },
  save: { height: 51, marginTop: 16, marginHorizontal: 21 },
});
