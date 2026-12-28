const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

export function formatPrice(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

export function formatDistance(miles: number | null): string {
  if (miles === null) return 'Nearby';
  if (miles < 0.1) return 'On your block';
  return `${miles < 10 ? miles.toFixed(1) : Math.round(miles)} mi away`;
}

export function formatShortDate(date: Date): string {
  return shortDate.format(date);
}

export function formatDateRange(start: Date, end: Date): string {
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}

/** "3:42 PM" today, "Mon" this week, otherwise "Mar 4". */
export function formatRelativeTime(date: Date | null): string {
  if (!date) return '';
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  if (date.toDateString() === now.toDateString()) return time.format(date);
  if (now.getTime() - date.getTime() < 6 * dayMs) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }
  return formatShortDate(date);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

/** First name plus last initial, e.g. "Sarah M." — how neighbors see each other publicly. */
export function publicName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? 'Neighbor';
  return `${parts[0]} ${parts[parts.length - 1]![0]!.toUpperCase()}.`;
}

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

/** Whole days between two dates, counting both ends (a same-day rental is 1 day). */
export function rentalDays(start: Date, end: Date): number {
  const a = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const b = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.max(1, Math.round((b - a) / 86_400_000) + 1);
}
