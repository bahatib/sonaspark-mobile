import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import LogoMark from '@assets/images/logo-mark.svg';
import { Txt } from '@/components/Txt';
import { hasOnboarded } from '@/lib/onboarding';
import { colors } from '@/theme';

const SPLASH_MS = 2500;

/** Intro screen: the animated green background from the design with the SonaPark mark. */
export default function Splash() {
  const player = useVideoPlayer(require('@assets/images/splash-bg.mp4'), (video) => {
    video.loop = true;
    video.muted = true;
    video.play();
  });

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const onboarded = await hasOnboarded();
      if (active) router.replace(onboarded ? '/(tabs)' : '/welcome');
    }, SPLASH_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {/* First frame of the animation, shown until the video is ready. */}
      <Image source={require('@assets/images/splash-bg.png')} contentFit="cover" style={StyleSheet.absoluteFill} />
      <VideoView player={player} nativeControls={false} contentFit="cover" allowsPictureInPicture={false} playsInline style={StyleSheet.absoluteFill} />
      <View style={styles.brand}>
        <LogoMark />
        <Txt variant="heading2" color={colors.lightGreen}>SonaPark</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.darkGreen, alignItems: 'center', justifyContent: 'center' },
  brand: { alignItems: 'center', gap: 15 },
});
