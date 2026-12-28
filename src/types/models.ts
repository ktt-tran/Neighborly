/**
 * Firestore document shapes. Timestamps are stored as Firestore `Timestamp`s
 * and converted to `Date` by the service layer, so screens only see `Date`.
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface UserProfile {
  id: string;
  displayName: string;
  bio: string;
  neighborhood: string;
  photoURL: string | null;
  /** Category ids the user cares about; used to personalize the feed. */
  interests: string[];
  createdAt: Date | null;
}

export interface Listing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhotoURL: string | null;
  title: string;
  description: string;
  category: string;
  pricePerDay: number;
  imageUrl: string;
  imagePath: string;
  /** Public, human-friendly area such as "Adams Morgan, Washington". Never a street address. */
  locationLabel: string;
  /** Rounded to ~100 m so a listing never reveals the owner's exact home. */
  coordinate: Coordinates;
  availableFrom: Date;
  availableUntil: Date;
  available: boolean;
  createdAt: Date | null;
}

/** A listing plus values computed for the current viewer. */
export interface FeedListing extends Listing {
  distanceMi: number | null;
}

export type RentalStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export interface RentalRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImageUrl: string;
  ownerId: string;
  renterId: string;
  renterName: string;
  startDate: Date;
  endDate: Date;
  days: number;
  total: number;
  status: RentalStatus;
  createdAt: Date | null;
}

export interface ParticipantInfo {
  name: string;
  photoURL: string | null;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantInfo: Record<string, ParticipantInfo>;
  listingId: string;
  listingTitle: string;
  lastMessage: string;
  lastSenderId: string;
  updatedAt: Date | null;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: Date | null;
}
