import { useEffect, useState } from 'react';

import { subscribeToListing } from '@/services/listings';
import type { Listing } from '@/types/models';

/** A single listing, kept live so availability changes show up immediately. */
export function useListing(id: string | undefined) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    return subscribeToListing(id, (next) => {
      setListing(next);
      setLoading(false);
    });
  }, [id]);

  return { listing, loading: id ? loading : false };
}
