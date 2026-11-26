import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { PinIcon } from '@/components/icons';
import { Txt } from '@/components/Txt';
import { api } from '@/lib/api';
import { track } from '@/lib/analytics';
import { syncPosition } from '@/lib/position';
import type { FoundPlace, Locations, Place } from '@/lib/types';
import { refetchQuery, setQueryData, useQuery } from '@/lib/useQuery';
import { colors, typography } from '@/theme';

type Props = { visible: boolean; onClose: () => void; manage?: boolean };

function PlacePill({ label, selected, outlined, onPress }: { label: string; selected?: boolean; outlined?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.pill, selected && styles.pillSelected, outlined && styles.pillOutlined]}
    >
      <PinIcon />
      <Txt variant="label" numberOfLines={1} style={styles.pillLabel}>{label}</Txt>
    </Pressable>
  );
}

/**
 * Where the dashboard looks: the phone's current area or a saved place. People can search
 * for a town or village and save it; from the profile ("Saved Locations") they can also remove places.
 */
export function LocationSheet({ visible, onClose, manage = false }: Props) {
  const { data } = useQuery<Locations>('/locations');
  const [text, setText] = useState('');
  const [results, setResults] = useState<FoundPlace[] | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // Search as the user types, after a short pause.
  useEffect(() => {
    const query = text.trim();
    if (query.length < 2) {
      setResults(null);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const found = await api<{ places: FoundPlace[] }>('GET', `/places/search?q=${encodeURIComponent(query)}`);
        if (active) setResults(found.places);
      } catch {
        if (active) setResults([]);
      }
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [text]);

  const apply = async (request: Promise<Locations>) => {
    try {
      setQueryData('/locations', await request);
      await Promise.all([refetchQuery('/dashboard'), refetchQuery('/pollutants'), refetchQuery('/me')]);
    } catch (cause) {
      setNote(cause instanceof Error ? cause.message : 'Something went wrong.');
    }
  };

  const useCurrent = async () => {
    setNote(null);
    if (!data?.current) {
      const result = await syncPosition(true);
      if (result === 'denied') setNote('Location is turned off for SonaPark. Allow it in your phone settings, or search for a place below.');
      if (result === 'unavailable') setNote('Your location could not be found. Search for a place below.');
      return;
    }
    await apply(api('PUT', '/locations/current/select'));
    if (!manage) onClose();
  };

  const select = async (place: Place) => {
    track('location_select', undefined, { id: place.id });
    await apply(api('PUT', `/locations/${place.id}/select`));
    if (!manage) onClose();
  };

  const save = async (place: FoundPlace) => {
    track('location_save');
    await apply(api('POST', '/locations', place));
    setText('');
  };

  const currentSaved = data?.current && data.saved.some((place) => place.id === data.current?.id);

  return (
    <BottomSheet visible={visible} onClose={onClose} tall>
      <Txt variant="heading6" color={colors.black} style={styles.title}>Saved Locations</Txt>

      <TextInput
        accessibilityLabel="Search a town or village"
        placeholder="Search a town or village"
        placeholderTextColor="#8A938D"
        value={text}
        onChangeText={setText}
        autoCorrect={false}
        returnKeyType="search"
        style={styles.search}
      />

      {results !== null ? (
        <>
          {results.length === 0 && <Txt variant="bodySmall" color={colors.black} style={styles.note}>No place found with that name.</Txt>}
          {results.map((place) => (
            <View key={`${place.latitude},${place.longitude}`} style={styles.row}>
              <View style={styles.found}>
                <PlacePill label={place.label} outlined />
                <Txt variant="caption" numberOfLines={1} style={styles.country}>{place.country}</Txt>
              </View>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void save(place)}>
                <Txt variant="heading6" style={styles.action}>Save</Txt>
              </Pressable>
            </View>
          ))}
        </>
      ) : (
        <>
          <View style={styles.row}>
            <PlacePill
              label={data?.current ? `Current: ${data.current.label}` : 'Use my current location'}
              selected={data?.following}
              onPress={() => void useCurrent()}
            />
            {manage && data?.current && !currentSaved && (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void apply(api('POST', '/locations', { current: true }))}>
                <Txt variant="heading6" style={styles.action}>Save</Txt>
              </Pressable>
            )}
          </View>
          {data?.saved.map((place) => (
            <View key={place.id} style={styles.row}>
              <PlacePill label={place.label} selected={place.selected} onPress={() => void select(place)} />
              {manage && (
                <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void apply(api('DELETE', `/locations/${place.id}`))}>
                  <Txt variant="heading6" style={styles.action}>Remove</Txt>
                </Pressable>
              )}
            </View>
          ))}
        </>
      )}
      {note !== null && <Txt variant="bodySmall" color={colors.black} style={styles.note}>{note}</Txt>}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 24, marginLeft: 21, textDecorationLine: 'underline' },
  search: {
    ...typography.body, color: colors.black, height: 44, marginTop: 14, marginBottom: 14, marginHorizontal: 21, paddingHorizontal: 16,
    borderRadius: 22, borderWidth: 1, borderColor: colors.lightGreen, backgroundColor: colors.white,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginHorizontal: 21, marginBottom: 10 },
  found: { flexShrink: 1, alignItems: 'flex-start' },
  country: { marginTop: 3, marginLeft: 39 },
  pill: { height: 34, maxWidth: '100%', flexShrink: 1, borderRadius: 17, paddingLeft: 5, paddingRight: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.peach },
  pillSelected: { backgroundColor: colors.lightGreen },
  pillOutlined: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.lightGreen, paddingLeft: 4, paddingRight: 15 },
  pillLabel: { flexShrink: 1, marginLeft: 10 },
  action: { textDecorationLine: 'underline' },
  note: { marginHorizontal: 21, marginTop: 4, lineHeight: 18 },
});
