import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Txt } from '@/components/Txt';
import { API_URL } from '@/lib/api';
import { colors } from '@/theme';

type Props = { loading: boolean; error: string | null; onRetry: () => void };

/** Shown in place of a screen's content while its first load is pending or has failed. */
export function StateView({ loading, error, onRetry }: Props) {
  if (loading) {
    return (
      <View style={styles.box}>
        <ActivityIndicator color={colors.darkGreen} />
      </View>
    );
  }
  return (
    <View style={styles.box}>
      <Txt variant="heading6" style={styles.center}>Can’t reach SonaPark right now</Txt>
      <Txt variant="bodySmall" color={colors.black} style={[styles.center, styles.detail]}>
        {error ?? 'Check your connection and try again.'}
        {__DEV__ ? `\n${API_URL}` : ''}
      </Txt>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
        <Txt variant="button">Try again</Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: 80, paddingHorizontal: 32, alignItems: 'center' },
  center: { textAlign: 'center' },
  detail: { marginTop: 8, lineHeight: 18 },
  retry: { marginTop: 20, height: 44, paddingHorizontal: 28, borderRadius: 50, backgroundColor: colors.lightGreen, justifyContent: 'center' },
});
