import type { Coordinates } from '@/types/models';

const EARTH_RADIUS_MI = 3958.8;

/** Great-circle distance in miles (haversine). */
export function distanceMiles(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_MI * Math.asin(Math.sqrt(h));
}

/**
 * Rounds coordinates to 3 decimal places (~110 m). Listings are stored with
 * these "fuzzed" coordinates so the public map never pinpoints someone's home.
 */
export function fuzzCoordinates({ latitude, longitude }: Coordinates): Coordinates {
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { latitude: round(latitude), longitude: round(longitude) };
}

export function isValidCoordinate(c: unknown): c is Coordinates {
  if (!c || typeof c !== 'object') return false;
  const { latitude, longitude } = c as Coordinates;
  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  );
}
