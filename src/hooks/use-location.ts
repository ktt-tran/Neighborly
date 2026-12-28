import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

import type { Coordinates } from '@/types/models';

type Status = 'loading' | 'granted' | 'denied' | 'error';

interface LocationResult {
  status: Exclude<Status, 'loading'>;
  coords: Coordinates | null;
}

async function readLocation(): Promise<LocationResult> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return { status: 'denied', coords: null };
    const position =
      (await Location.getLastKnownPositionAsync()) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    return {
      status: 'granted',
      coords: { latitude: position.coords.latitude, longitude: position.coords.longitude },
    };
  } catch {
    return { status: 'error', coords: null };
  }
}

/**
 * The device's approximate location. Uses balanced accuracy (≈100 m), which is
 * all distance sorting needs and is easier on battery than high accuracy.
 */
export function useLocation() {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  const apply = useCallback((result: LocationResult) => {
    setStatus(result.status);
    if (result.coords) setCoords(result.coords);
    return result.coords;
  }, []);

  useEffect(() => {
    let active = true;
    readLocation().then((result) => active && apply(result));
    return () => {
      active = false;
    };
  }, [apply]);

  const refresh = useCallback(async () => apply(await readLocation()), [apply]);

  return { coords, status, refresh };
}

/**
 * Turns coordinates into a public-friendly label like "Adams Morgan, Washington".
 * Never includes the street: this label is shown to everyone who sees the listing.
 */
export async function describeArea(coords: Coordinates): Promise<string> {
  try {
    const [place] = await Location.reverseGeocodeAsync(coords);
    if (!place) return '';
    const area = place.district || place.subregion || '';
    const city = place.city || place.region || '';
    return [area, city].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ');
  } catch {
    return '';
  }
}

/** Looks up a typed address or neighborhood. Returns null when nothing matches. */
export async function lookupAddress(query: string): Promise<Coordinates | null> {
  try {
    const [result] = await Location.geocodeAsync(query);
    return result ? { latitude: result.latitude, longitude: result.longitude } : null;
  } catch {
    return null;
  }
}
