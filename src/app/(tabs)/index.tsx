import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AqiGauge } from '@/components/AqiGauge';
import { AreaChart } from '@/components/AreaChart';
import { Avatar } from '@/components/Avatar';
import { PollutantCard, SourceCard, Surface } from '@/components/cards';
import { ChevronDownIcon, PinIcon, WeatherIcon } from '@/components/icons';
import { LocationSheet } from '@/components/LocationSheet';
import { NAV_BAR_CLEARANCE } from '@/components/NavBar';
import { PillButton } from '@/components/PillButton';
import { ReportSheet } from '@/components/ReportSheet';
import { StateView } from '@/components/StateView';
import { Txt } from '@/components/Txt';
import { enableNotificationsOnFirstRun } from '@/lib/notifications';
import { syncPosition } from '@/lib/position';
import type { Dashboard, DataSource } from '@/lib/types';
import { useTopInset } from '@/lib/useTopInset';
import { useQuery } from '@/lib/useQuery';
import { colors, DESIGN_STATUS_BAR, fonts } from '@/theme';

function WeatherRow({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.weatherRow}>
      <View style={styles.weatherIcon}>
        <WeatherIcon />
      </View>
      <View style={styles.weatherText}>
        <Txt style={[styles.weatherLine, styles.weatherValue]} numberOfLines={1}>{value}</Txt>
        <Txt style={styles.weatherLine} numberOfLines={1}>{label}</Txt>
      </View>
    </View>
  );
}

/** Says honestly where the air-quality number comes from. */
function describeSource(source: DataSource) {
  if (source.kind === 'measured') return `Measured at ${source.station} · ${source.distanceKm} km away`;
  return `Estimated for your area · regional model (~${source.resolutionKm} km)`;
}

/** Dashboard ("dashboard warning / danger / success" frames; the state follows the live AQI). */
export default function Home() {
  const topInset = useTopInset();
  const { width } = useWindowDimensions();
  const { data, loading, error, errorStatus, refresh } = useQuery<Dashboard>('/dashboard');
  const [refreshing, setRefreshing] = useState(false);
  const [pickingLocation, setPickingLocation] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [locating, setLocating] = useState(true);

  // Follow the phone: ask for location once on first launch, then update quietly whenever the app comes back.
  useEffect(() => {
    void syncPosition(true).finally(() => setLocating(false));
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void syncPosition(false);
    });
    return () => subscription.remove();
  }, []);

  // Alerts are the point of the app: once there is something to show, offer to notify (asked once).
  const hasData = data !== undefined;
  useEffect(() => {
    if (hasData) void enableNotificationsOnFirstRun();
  }, [hasData]);

  const useMyLocation = async () => {
    setLocating(true);
    const result = await syncPosition(true);
    setLocating(false);
    if (result === 'denied' || result === 'unavailable') setPickingLocation(true);
  };
  const needsLocation = !data && errorStatus === 409 && !locating;

  const onRefresh = async () => {
    setRefreshing(true);
    await syncPosition(false);
    await refresh();
    setRefreshing(false);
  };

  // The card is 417pt wide in the design; on narrower phones the gauge shrinks to keep clear of the readings.
  const cardWidth = width - 23;
  const gaugeScale = Math.min(1, (cardWidth - 206) / 189);

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: topInset + 68 - DESIGN_STATUS_BAR, paddingBottom: NAV_BAR_CLEARANCE }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={colors.darkGreen} />}
      >
        {needsLocation ? (
          <View style={styles.welcome}>
            <Txt variant="heading3" style={styles.center}>Where are you?</Txt>
            <Txt variant="bodySmall" color={colors.black} style={[styles.center, styles.welcomeText]}>
              SonaPark shows the air quality and hazard alerts for the area you are in. Only the area (about 1 km) is
              used, never your exact position.
            </Txt>
            <PillButton label="Use my current location" disabled={locating} onPress={() => void useMyLocation()} style={styles.welcomeButton} />
            <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setPickingLocation(true)}>
              <Txt variant="heading6" style={styles.underlined}>Choose a place instead</Txt>
            </Pressable>
          </View>
        ) : !data ? (
          <StateView loading={loading || locating} error={error} onRetry={() => void refresh()} />
        ) : (
          <>
            <View style={styles.greeting}>
              <Txt variant="heading1" numberOfLines={1} style={styles.hello}>{data.greetingName ? `Hello, ${data.greetingName}` : 'Hello'}</Txt>
              <Pressable accessibilityRole="button" accessibilityLabel="Profile" onPress={() => router.navigate('/(tabs)/profile')}>
                <Avatar uri={data.avatarUrl} name={data.greetingName || 'Guest'} />
              </Pressable>
            </View>

            <View style={styles.card}>
              <Pressable accessibilityRole="button" accessibilityLabel="Change location" onPress={() => setPickingLocation(true)} style={styles.location}>
                <PinIcon />
                <Txt variant="label" numberOfLines={1} style={styles.locationLabel}>{data.location.label}</Txt>
                <ChevronDownIcon />
              </Pressable>

              <View style={styles.readings}>
                <WeatherRow value={`${Math.round(data.weather.temperatureC)}°C`} label="Temperature" />
                <WeatherRow value={`${Math.round(data.weather.humidityPercent)}%`} label="Humidity" />
                <WeatherRow value={`${Math.round(data.weather.windKmh)}km/h`} label="Wind" />
              </View>

              <View style={[styles.gauge, { transform: [{ scale: gaugeScale }] }]}>
                <AqiGauge value={data.aqi.value} max={data.aqi.max} level={data.aqi.level} label={data.aqi.label} />
              </View>

              <Txt variant="bodyLarge" numberOfLines={1} adjustsFontSizeToFit style={styles.message}>{data.aqi.message}</Txt>
              <Txt variant="helper" numberOfLines={1} adjustsFontSizeToFit style={styles.source}>{describeSource(data.source)}</Txt>
            </View>

            {/* What makes SonaPark useful day to day: when to go out, and what neighbours are seeing. */}
            <View style={styles.insights}>
              {data.bestTime && (
                <SourceCard
                  title={`Best time outside ${data.bestTime.day}`}
                  caption={`${data.bestTime.from} – ${data.bestTime.to} · ${data.bestTime.note}`}
                  captionColor={colors.darkGreen}
                  readable
                />
              )}
              <SourceCard
                title={data.community.reports.length > 0 ? 'Neighbours’ reports nearby' : 'What do you see around you?'}
                caption={
                  data.community.reports.length > 0
                    ? `${data.community.reports.map((report) => `${report.label} ×${report.people}`).join(' · ')} · last ${data.community.windowHours} h`
                    : 'Tell your neighbours about smoke, dust or flooding'
                }
                captionColor={data.community.reports.length > 0 ? undefined : colors.darkGreen}
                readable
                onPress={() => setReporting(true)}
              />
            </View>

            <Pressable accessibilityRole="button" onPress={() => router.push('/pollutants')} style={styles.sectionTitle}>
              <Txt variant="bodyLarge">Pollutants</Txt>
            </Pressable>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pollutants}>
              {data.pollutants.map((pollutant) => (
                <PollutantCard
                  key={pollutant.code}
                  name={pollutant.name}
                  value={pollutant.value}
                  unit={pollutant.unit}
                  description={pollutant.description}
                />
              ))}
            </ScrollView>

            <Txt variant="bodyLarge" style={styles.trendTitle}>24 hour trend</Txt>
            <Surface style={styles.trend}>
              <Txt variant="bodyLarge">Average AQI</Txt>
              <Txt variant="heading1" style={styles.average}>{data.trend.average}</Txt>
              <AreaChart
                values={data.trend.points.map((point) => point.aqi)}
                height={212}
                topInset={44 / 212}
                bottomInset={123 / 212}
                bottomRadius={20}
                style={styles.chart}
              />
              <View style={styles.tips}>
                <Txt variant="bodyLarge" style={styles.underlined}>Health Tips</Txt>
                <View style={styles.tipList}>
                  {data.healthTips.map((tip) => (
                    <View key={tip} style={styles.tip}>
                      <Txt>{tip}</Txt>
                    </View>
                  ))}
                </View>
              </View>
            </Surface>
          </>
        )}
      </ScrollView>

      <LocationSheet visible={pickingLocation} onClose={() => setPickingLocation(false)} />
      <ReportSheet visible={reporting} onClose={() => setReporting(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.peach },

  greeting: { height: 60, marginLeft: 21, marginRight: 22, flexDirection: 'row', justifyContent: 'space-between' },
  hello: { flexShrink: 1, marginTop: 17 },

  card: { height: 404, marginTop: 11, marginLeft: 11, marginRight: 12, borderRadius: 20, backgroundColor: colors.lightGreen },
  location: {
    position: 'absolute', left: 15, top: 21, height: 34, maxWidth: '90%', borderRadius: 17, backgroundColor: colors.peach,
    flexDirection: 'row', alignItems: 'center', paddingLeft: 5, paddingRight: 5,
  },
  locationLabel: { flexShrink: 1, marginLeft: 10, marginRight: 13 },
  readings: { position: 'absolute', left: 15, top: 96, gap: 26 },
  weatherRow: { width: 153, height: 48 },
  weatherIcon: { position: 'absolute', left: 8, top: 12 },
  weatherText: { position: 'absolute', left: 51, top: -9 },
  weatherLine: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 31 },
  weatherValue: { fontFamily: fonts.medium },
  gauge: { position: 'absolute', right: 19, top: 102, transformOrigin: 'right center' },
  message: { position: 'absolute', left: 15, right: 15, top: 333, textAlign: 'center' },
  source: { position: 'absolute', left: 15, right: 15, top: 368, textAlign: 'center' },

  insights: { marginTop: 11, marginLeft: 11, marginRight: 12, gap: 6 },

  welcome: { paddingTop: 120, paddingHorizontal: 32, alignItems: 'center' },
  center: { textAlign: 'center' },
  welcomeText: { marginTop: 12, lineHeight: 20 },
  welcomeButton: { alignSelf: 'stretch', marginTop: 28, marginBottom: 22 },

  sectionTitle: { marginTop: 11, marginLeft: 11, alignSelf: 'flex-start' },
  pollutants: { paddingLeft: 11, paddingRight: 12, paddingTop: 6, gap: 22 },

  trendTitle: { marginTop: 17, marginLeft: 16 },
  trend: { marginTop: 10, marginLeft: 16, marginRight: 17, paddingTop: 15, paddingHorizontal: 7, paddingBottom: 31 },
  average: { marginTop: 4 },
  chart: { marginTop: 20, marginHorizontal: 10 },
  tips: { marginTop: 38, marginLeft: 10, marginRight: 0 },
  underlined: { textDecorationLine: 'underline' },
  tipList: { marginTop: 10, gap: 5 },
  tip: { minHeight: 30, justifyContent: 'center' },
});
