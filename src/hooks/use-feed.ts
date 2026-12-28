import { useEffect, useMemo, useState } from 'react';

import { subscribeToListings } from '@/services/listings';
import type { Coordinates, FeedListing, Listing, UserProfile } from '@/types/models';
import { distanceMiles } from '@/utils/geo';

interface FeedOptions {
  viewer: UserProfile;
  location: Coordinates | null;
  category?: string | null;
  search?: string;
}

/** How many "miles" of distance an interest match is worth when ranking. */
const INTEREST_BOOST_MI = 1.5;

/**
 * Live, personalized feed:
 * - hides the viewer's own listings and ones whose availability window has ended
 * - ranks by distance, nudging categories the viewer follows toward the top
 * - falls back to newest-first when location is unavailable
 */
export function useFeed({ viewer, location, category, search = '' }: FeedOptions) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Captured once per screen visit; listings ending later today still show.
  const [now] = useState(() => Date.now());

  useEffect(() => {
    return subscribeToListings(
      (next) => {
        setListings(next);
        setLoading(false);
        setError(null);
      },
      () => {
        setLoading(false);
        setError('Couldn’t load listings. Pull down to try again.');
      },
    );
  }, []);

  const ranked = useMemo<FeedListing[]>(() => {
    const interests = new Set(viewer.interests);

    const withDistance = listings
      .filter((l) => l.ownerId !== viewer.id && l.availableUntil.getTime() >= now)
      .map<FeedListing>((l) => ({
        ...l,
        distanceMi: location ? distanceMiles(location, l.coordinate) : null,
      }));

    const score = (l: FeedListing) => {
      const boost = interests.has(l.category) ? INTEREST_BOOST_MI : 0;
      if (l.distanceMi !== null) return l.distanceMi - boost;
      // No location: newer is better, interests still win ties.
      return -((l.createdAt?.getTime() ?? 0) / 86_400_000) - boost;
    };

    return withDistance.sort((a, b) => score(a) - score(b));
  }, [listings, location, now, viewer.id, viewer.interests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ranked.filter(
      (l) =>
        (!category || l.category === category) &&
        (!q || l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q)),
    );
  }, [ranked, category, search]);

  return { all: ranked, listings: filtered, loading, error };
}
