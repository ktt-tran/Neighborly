import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { describeArea, lookupAddress, useLocation } from '@/hooks/use-location';
import type { Coordinates } from '@/types/models';

export interface PickedLocation {
  label: string;
  coordinate: Coordinates;
}

interface LocationFieldProps {
  value: PickedLocation | null;
  onChange: (value: PickedLocation | null) => void;
  error?: string | false;
}

/** Used when the area has no name. Never fall back to the typed address: labels are public. */
const UNNAMED_AREA = 'Nearby';

/**
 * Pickup area for a listing. Uses the device geocoder (no API key in the app),
 * and only an approximate area is ever saved. The original used the Google
 * Places API directly from the client, which exposed the key, and stored the
 * owner's full street address publicly.
 */
export function LocationField({ value, onChange, error }: LocationFieldProps) {
  const { refresh } = useLocation();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<'gps' | 'search' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const resolve = async (coordinate: Coordinates | null) => {
    if (!coordinate) {
      setMessage('We couldn’t find that place. Try a street and city.');
      return;
    }
    const label = (await describeArea(coordinate)) || UNNAMED_AREA;
    onChange({ label, coordinate });
    setMessage(null);
    setQuery('');
  };

  const useCurrent = async () => {
    setBusy('gps');
    const coords = await refresh();
    if (!coords) setMessage('Location is off. Type an address instead.');
    else await resolve(coords);
    setBusy(null);
  };

  const search = async () => {
    if (!query.trim()) return;
    setBusy('search');
    await resolve(await lookupAddress(query.trim()));
    setBusy(null);
  };

  return (
    <View style={styles.wrapper}>
      <ThemedText type="smallStrong">Pickup area</ThemedText>

      {value ? (
        <View style={styles.picked}>
          <Icon name="location" size={18} color={Colors.mossInk} />
          <ThemedText type="bodyStrong" style={styles.flex}>
            {value.label}
          </ThemedText>
          <Button label="Change" variant="quiet" size="compact" onPress={() => onChange(null)} />
        </View>
      ) : (
        <>
          <Button
            label="Use my current location"
            icon="navigate-outline"
            variant="secondary"
            onPress={useCurrent}
            loading={busy === 'gps'}
          />
          <View style={[styles.search, !!error && styles.invalid]}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={search}
              placeholder="Or type a street, city"
              placeholderTextColor={Colors.pebble}
              accessibilityLabel="Pickup address"
              returnKeyType="search"
              style={styles.input}
            />
            <Button
              label="Find"
              size="compact"
              onPress={search}
              loading={busy === 'search'}
              disabled={!query.trim()}
            />
          </View>
        </>
      )}

      <ThemedText type="caption" tone={message || error ? 'danger' : 'stone'}>
        {message ??
          (error || 'Neighbors only see the general area. Share the exact spot in chat.')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  flex: {
    flex: 1,
  },
  picked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.xxs,
    minHeight: 52,
    borderRadius: Radius.control,
    backgroundColor: Colors.mossWash,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingLeft: Spacing.md,
    paddingRight: 6,
    minHeight: 52,
    borderRadius: Radius.control,
    borderWidth: 1.5,
    borderColor: Colors.line,
    backgroundColor: Colors.surface,
  },
  invalid: {
    borderColor: Colors.danger,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.ink,
    paddingVertical: 12,
  },
});
