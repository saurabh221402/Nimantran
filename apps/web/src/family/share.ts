import type { CardState } from '@nimantran/card-schema';
import { LOCALES } from '@nimantran/i18n';

export const guestLink = (slug: string, code = ''): string =>
  `${location.origin}/w/${slug}${code && `?g=${code}`}`;

export function whatsappLink(card: CardState, link: string, guest = ''): string {
  const { invited } = LOCALES[card.language].words;
  const message = `${guest && `${guest}, `}${invited}\n${card.firstName} & ${card.secondName}\n${link}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export async function copyText(button: HTMLElement, text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    prompt('Copy this link', text);
  }
  window.setTimeout(() => {
    button.textContent = 'Copy link';
  }, 1800);
}

/** Reads one guest per line, such as "Sharma family, 4". The number is a seat limit. */
export function parseGuests(text: string): { name: string; seats?: number }[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [, name, seats] = /^(.*?)[,\t]\s*(\d{1,2})$/.exec(line) ?? [];
      return name && seats ? { name: name.trim(), seats: Number(seats) } : { name: line };
    });
}

/** A leading quote stops Excel from running a guest's text as a formula. */
const cell = (value: string | number): string =>
  `"${String(value)
    .replace(/^[=+\-@\t]/, "'$&")
    .replace(/"/g, '""')}"`;
export const toCsv = (rows: (string | number)[][]): string =>
  rows.map((row) => row.map(cell).join(',')).join('\r\n');
