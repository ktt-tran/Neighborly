import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import { DEFAULT_CATEGORIES, type Category } from '@/constants/categories';
import type { Coordinates, Listing, UserProfile } from '@/types/models';
import { fuzzCoordinates } from '@/utils/geo';
import { cleanText, LIMITS } from '@/utils/validation';

import { db } from './firebase/config';
import { num, str, toDate } from './firebase/converters';
import { deleteImage, uploadImage } from './storage';

const listingsCol = collection(db, 'listings');
const FEED_SIZE = 100;

function toListing(id: string, data: Record<string, unknown>): Listing {
  const coord = (data.coordinate ?? {}) as Partial<Coordinates>;
  return {
    id,
    ownerId: str(data.ownerId),
    ownerName: str(data.ownerName, 'Neighbor'),
    ownerPhotoURL: typeof data.ownerPhotoURL === 'string' ? data.ownerPhotoURL : null,
    title: str(data.title),
    description: str(data.description),
    category: str(data.category, 'other'),
    pricePerDay: num(data.pricePerDay),
    imageUrl: str(data.imageUrl),
    imagePath: str(data.imagePath),
    locationLabel: str(data.locationLabel),
    coordinate: { latitude: num(coord.latitude), longitude: num(coord.longitude) },
    availableFrom: toDate(data.availableFrom) ?? new Date(),
    availableUntil: toDate(data.availableUntil) ?? new Date(),
    available: data.available !== false,
    createdAt: toDate(data.createdAt),
  };
}

/** Live feed of available listings, newest first. Ranking happens client-side (see useFeed). */
export function subscribeToListings(
  onChange: (listings: Listing[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(
    listingsCol,
    where('available', '==', true),
    orderBy('createdAt', 'desc'),
    limit(FEED_SIZE),
  );
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => toListing(d.id, d.data()))),
    onError,
  );
}

export function subscribeToUserListings(uid: string, onChange: (listings: Listing[]) => void) {
  const q = query(listingsCol, where('ownerId', '==', uid), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => toListing(d.id, d.data()))),
    () => onChange([]),
  );
}

export async function getListing(id: string): Promise<Listing | null> {
  const snap = await getDoc(doc(listingsCol, id));
  return snap.exists() ? toListing(snap.id, snap.data()) : null;
}

export function subscribeToListing(id: string, onChange: (listing: Listing | null) => void) {
  return onSnapshot(
    doc(listingsCol, id),
    (snap) => onChange(snap.exists() ? toListing(snap.id, snap.data()) : null),
    () => onChange(null),
  );
}

export interface NewListingInput {
  title: string;
  description: string;
  category: string;
  pricePerDay: number;
  localImageUri: string;
  locationLabel: string;
  coordinate: Coordinates;
  availableFrom: Date;
  availableUntil: Date;
}

export async function createListing(owner: UserProfile, input: NewListingInput) {
  // Generate the id first so the image can live at listings/{uid}/{listingId}.jpg.
  const listingRef = doc(listingsCol);
  const imagePath = `listings/${owner.id}/${listingRef.id}.jpg`;
  const { url } = await uploadImage(input.localImageUri, imagePath);

  await setDoc(listingRef, {
    ownerId: owner.id,
    ownerName: owner.displayName,
    ownerPhotoURL: owner.photoURL,
    title: cleanText(input.title).slice(0, LIMITS.titleMax),
    description: cleanText(input.description).slice(0, LIMITS.descriptionMax),
    category: input.category,
    pricePerDay: input.pricePerDay,
    imageUrl: url,
    imagePath,
    locationLabel: cleanText(input.locationLabel).slice(0, 80),
    coordinate: fuzzCoordinates(input.coordinate),
    availableFrom: Timestamp.fromDate(input.availableFrom),
    availableUntil: Timestamp.fromDate(input.availableUntil),
    available: true,
    createdAt: serverTimestamp(),
  });
  return listingRef.id;
}

export async function setListingAvailability(id: string, available: boolean) {
  await updateDoc(doc(listingsCol, id), { available });
}

export async function deleteListing(listing: Listing) {
  await deleteDoc(doc(listingsCol, listing.id));
  await deleteImage(listing.imagePath);
}

/**
 * Reads optional extra categories from the Firestore `Category` collection
 * (documents shaped `{ type: string }`, as in the original app) and merges
 * them with the built-in list.
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(collection(db, 'Category'));
    const extras = snap.docs
      .map((d) => str(d.data().type))
      .filter(Boolean)
      .filter((type) => !DEFAULT_CATEGORIES.some((c) => c.label.toLowerCase() === type.toLowerCase()))
      .map<Category>((type) => ({
        id: type.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        label: type,
        icon: 'pricetag-outline',
      }));
    return [...DEFAULT_CATEGORIES.slice(0, -1), ...extras, DEFAULT_CATEGORIES.at(-1)!];
  } catch {
    return DEFAULT_CATEGORIES;
  }
}
