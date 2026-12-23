import type { CardState } from '@nimantran/card-schema';
import { LIMITS, normalizeCard } from '@nimantran/card-schema';
import { Fail } from './http';

/** Plain text from a person: control characters go, line breaks stay. */
export const cleanText = (value: unknown, max: number): string =>
  String(value ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);

export const wholeNumber = (value: unknown, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.floor(Number(value)) || min));

export function cardFrom(value: unknown): { card: CardState; json: string } {
  if (typeof value !== 'object' || value === null) throw new Fail(400, 'The card is missing.');
  const card = normalizeCard(value);
  const json = JSON.stringify(card);
  if (json.length > LIMITS.stateBytes) throw new Fail(413, 'The card has too much text.');
  return { card, json };
}
