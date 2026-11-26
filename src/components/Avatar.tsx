import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Txt } from '@/components/Txt';
import { colors } from '@/theme';

/** 60pt round profile photo; falls back to the person's initial until a photo is set. */
export function Avatar({ uri, name }: { uri: string | null | undefined; name: string }) {
  if (uri) return <Image source={{ uri }} contentFit="cover" style={styles.avatar} accessibilityLabel={name} />;
  return (
    <View style={[styles.avatar, styles.fallback]} accessibilityLabel={name}>
      <Txt variant="heading3" color={colors.lightGreen}>{name.trim().charAt(0).toUpperCase()}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 60, height: 60, borderRadius: 30 },
  fallback: { backgroundColor: colors.darkGreen, alignItems: 'center', justifyContent: 'center' },
});
