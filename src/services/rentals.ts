import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import type { Listing, RentalRequest, RentalStatus, UserProfile } from '@/types/models';
import { formatDateRange, formatPrice, rentalDays } from '@/utils/format';

import { db } from './firebase/config';
import { num, str, toDate } from './firebase/converters';
import { openConversation, sendMessage } from './messages';

const rentalsCol = collection(db, 'rentalRequests');
export const MAX_RENTAL_DAYS = 30;

function toRental(id: string, data: Record<string, unknown>): RentalRequest {
  return {
    id,
    listingId: str(data.listingId),
    listingTitle: str(data.listingTitle),
    listingImageUrl: str(data.listingImageUrl),
    ownerId: str(data.ownerId),
    renterId: str(data.renterId),
    renterName: str(data.renterName, 'Neighbor'),
    startDate: toDate(data.startDate) ?? new Date(),
    endDate: toDate(data.endDate) ?? new Date(),
    days: num(data.days, 1),
    total: num(data.total),
    status: (str(data.status, 'pending') as RentalStatus) ?? 'pending',
    createdAt: toDate(data.createdAt),
  };
}

/**
 * Sends a rental request and posts a summary into the chat with the owner.
 * Returns the conversation id so the caller can open the chat.
 */
export async function requestRental(
  renter: UserProfile,
  listing: Listing,
  startDate: Date,
  endDate: Date,
): Promise<string> {
  const days = rentalDays(startDate, endDate);
  if (days > MAX_RENTAL_DAYS) {
    throw new Error(`Rentals can be up to ${MAX_RENTAL_DAYS} days.`);
  }
  // Price is computed here for display, but firestore.rules re-checks it against
  // the listing's real price so a modified client can't change what it costs.
  const total = days * listing.pricePerDay;

  await setDoc(doc(rentalsCol), {
    listingId: listing.id,
    listingTitle: listing.title,
    listingImageUrl: listing.imageUrl,
    ownerId: listing.ownerId,
    renterId: renter.id,
    renterName: renter.displayName,
    startDate: Timestamp.fromDate(startDate),
    endDate: Timestamp.fromDate(endDate),
    days,
    total,
    status: 'pending',
    createdAt: serverTimestamp(),
  });

  const conversationId = await openConversation(renter, listing);
  await sendMessage(
    conversationId,
    renter.id,
    `Hi! I’d like to borrow your ${listing.title} ${formatDateRange(startDate, endDate)} ` +
      `(${days} ${days === 1 ? 'day' : 'days'}, ${formatPrice(total)}).`,
  );
  return conversationId;
}

/** Requests the user has sent (as renter) or received (as owner), newest first. */
export function subscribeToRentals(
  uid: string,
  role: 'renter' | 'owner',
  onChange: (requests: RentalRequest[]) => void,
) {
  const q = query(
    rentalsCol,
    where(role === 'renter' ? 'renterId' : 'ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => toRental(d.id, d.data()))),
    () => onChange([]),
  );
}

export async function updateRentalStatus(request: RentalRequest, status: RentalStatus) {
  await updateDoc(doc(rentalsCol, request.id), { status, updatedAt: serverTimestamp() });
}
