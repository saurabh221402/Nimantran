import type { CardState, Language, WeddingFunction } from '@nimantran/card-schema';

const DAY = 86_400_000;
/** Weddings are in India, so typed times are India time wherever the guest is. */
const INDIA = '+05:30';

/** The day of a function as midnight UTC, which keeps it the same day in every time zone. */
export function functionDay(
  card: Pick<CardState, 'date'>,
  fn?: Pick<WeddingFunction, 'date' | 'dayOffset'>,
): Date {
  if (fn?.date) return new Date(fn.date + 'T00:00:00Z');
  return new Date(Date.parse(card.date + 'T00:00:00Z') + (fn?.dayOffset ?? 0) * DAY);
}
const locale = (language: Language): string => `${language}-IN-u-nu-latn`;
export const formatDay = (day: Date, language: Language, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(locale(language), { timeZone: 'UTC', ...options }).format(day);
export const formatTime = (time: string, language: Language): string =>
  time
    ? formatDay(new Date(`2000-01-01T${time}:00Z`), language, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : '';

export const minutesUntil = (card: Pick<CardState, 'date' | 'time'>, now = Date.now()): number =>
  Math.max(0, Math.floor((Date.parse(`${card.date}T${card.time || '00:00'}:00${INDIA}`) - now) / 60_000));

const compact = (moment: Date): string => moment.toISOString().replace(/[-:]|\.\d+/g, '');
/** A Google Calendar link: three hours long, or the whole day when no time is set. */
export function calendarLink(title: string, day: Date, time: string, place: string): string {
  let dates: string;
  if (time) {
    const start = new Date(`${day.toISOString().slice(0, 10)}T${time}:00${INDIA}`);
    dates = `${compact(start)}/${compact(new Date(start.getTime() + 3 * 3_600_000))}`;
  } else {
    dates = `${compact(day).slice(0, 8)}/${compact(new Date(day.getTime() + DAY)).slice(0, 8)}`;
  }
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, dates, location: place })}`;
}
export const mapLink = (place: string): string =>
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: place })}`;

/** Only web addresses. Stops links such as javascript: from reaching the page. */
export function safeUrl(value: string): string {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}
