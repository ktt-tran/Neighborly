import type { IconName } from '@/components/ui/icon';

export interface Category {
  id: string;
  label: string;
  icon: IconName;
}

/**
 * Built-in categories. The app also reads the optional Firestore `Category`
 * collection (as the original Post screen did) and merges any extras in.
 */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'power-tools', label: 'Power tools', icon: 'construct-outline' },
  { id: 'hand-tools', label: 'Hand tools', icon: 'hammer-outline' },
  { id: 'yard-garden', label: 'Yard & garden', icon: 'leaf-outline' },
  { id: 'ladders', label: 'Ladders', icon: 'trending-up-outline' },
  { id: 'cleaning', label: 'Cleaning', icon: 'water-outline' },
  { id: 'outdoor', label: 'Camping & outdoor', icon: 'bonfire-outline' },
  { id: 'party', label: 'Party & events', icon: 'balloon-outline' },
  { id: 'moving', label: 'Moving', icon: 'cube-outline' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline' },
];

export function categoryLabel(id: string, categories: Category[] = DEFAULT_CATEGORIES): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}
