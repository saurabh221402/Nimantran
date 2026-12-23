import type { CardState, WeddingFunction } from './card';
import { CARD_VERSION } from './card';
import * as o from './options';
import { SAMPLE_CARD, isTemplate } from './templates';

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);
const color = (v: unknown, fallback: string): string =>
  typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
const text = (v: unknown, fallback: string, max: number): string =>
  typeof v === 'string' ? v.slice(0, max) : fallback;

export const isDate = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(v)) return false;
  const day = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(v);
};
export const isTime = (v: unknown): v is string =>
  typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

function weddingFunction(v: unknown): WeddingFunction | null {
  if (!isObject(v) || !o.FUNCTION_TYPES.includes(v.type as o.FunctionType)) return null;
  const offset = Math.round(Number(v.dayOffset));
  return {
    type: v.type as o.FunctionType,
    name: text(v.name, '', o.LIMITS.shortText),
    dayOffset: Number.isFinite(offset) ? Math.max(-60, Math.min(60, offset)) : 0,
    date: isDate(v.date) ? v.date : '',
    time: isTime(v.time) ? v.time : '',
    venue: text(v.venue, '', o.LIMITS.venue),
    dress: text(v.dress, '', o.LIMITS.shortText),
    side: oneOf(v.side, o.SIDES, ''),
  };
}

/**
 * Turns anything into a valid card: unknown fields are dropped and bad values fall back to the sample card.
 * Both the browser and the server run this, so a stored card is always safe to draw.
 * It does not make text safe for HTML. Escape text when it is drawn.
 */
export function normalizeCard(input: unknown): CardState {
  const d = structuredClone(SAMPLE_CARD);
  if (!isObject(input)) return d;
  const g = isObject(input.groom) ? input.groom : {};
  const b = isObject(input.bride) ? input.bride : {};
  const short = (k: keyof CardState, max: number = o.LIMITS.shortText) => text(input[k], d[k] as string, max);
  const flag = (k: keyof CardState) => bool(input[k], d[k] as boolean);

  const seen = new Set<string>();
  const sections = (Array.isArray(input.sections) ? input.sections : [])
    .filter((s): s is Raw => isObject(s) && o.SECTIONS.includes(s.id as o.SectionId))
    .filter((s) => !seen.has(s.id as string) && seen.add(s.id as string))
    .map((s) => ({ id: s.id as o.SectionId, on: s.on === true }));

  return {
    version: CARD_VERSION,
    template: typeof input.template === 'string' && isTemplate(input.template) ? input.template : d.template,
    scene: oneOf(input.scene, o.SCENES, d.scene),
    topDecor: oneOf(input.topDecor, o.TOP_DECORS, d.topDecor),
    mainColor: color(input.mainColor, d.mainColor),
    accentColor: color(input.accentColor, d.accentColor),
    night: flag('night'),
    opening: oneOf(input.opening, o.OPENINGS, d.opening),
    falling: oneOf(input.falling, o.FALLING, d.falling),
    fallingAmount: [12, 28, 60].includes(input.fallingAmount as number)
      ? (input.fallingAmount as number)
      : d.fallingAmount,
    font: oneOf(input.font, o.FONTS, d.font),
    depth: flag('depth'),
    scratchDate: flag('scratchDate'),
    showCouple: flag('showCouple'),
    groom: {
      outfit: oneOf(g.outfit, o.GROOM_OUTFITS, d.groom.outfit),
      headwear: oneOf(g.headwear, o.GROOM_HEADWEAR, d.groom.headwear),
      outfitColor: color(g.outfitColor, d.groom.outfitColor),
      headwearColor: color(g.headwearColor, d.groom.headwearColor),
      skin: color(g.skin, d.groom.skin),
      beard: bool(g.beard, d.groom.beard),
    },
    bride: {
      outfit: oneOf(b.outfit, o.BRIDE_OUTFITS, d.bride.outfit),
      veil: bool(b.veil, d.bride.veil),
      outfitColor: color(b.outfitColor, d.bride.outfitColor),
      accentColor: color(b.accentColor, d.bride.accentColor),
      skin: color(b.skin, d.bride.skin),
    },
    language: oneOf(input.language, o.LANGUAGES, d.language),
    blessing: oneOf(input.blessing, o.BLESSINGS, d.blessing),
    customBlessing: short('customBlessing'),
    firstName: short('firstName'),
    secondName: short('secondName'),
    date: isDate(input.date) ? input.date : d.date,
    time: input.time === '' || isTime(input.time) ? input.time : d.time,
    venue: short('venue', o.LIMITS.venue),
    hashtag: short('hashtag'),
    message: short('message', o.LIMITS.longText),
    familyOne: short('familyOne', o.LIMITS.longText),
    familyTwo: short('familyTwo', o.LIMITS.longText),
    story: short('story', o.LIMITS.longText),
    travel: short('travel', o.LIMITS.longText),
    dressCode: short('dressCode', o.LIMITS.longText),
    liveUrl: short('liveUrl', o.LIMITS.url),
    contactName: short('contactName'),
    contactPhone: short('contactPhone'),
    shopName: short('shopName'),
    showShop: flag('showShop'),
    photoFrame: oneOf(input.photoFrame, o.PHOTO_FRAMES, d.photoFrame),
    tune: oneOf(input.tune, o.TUNES, d.tune),
    dholBeat: flag('dholBeat'),
    autoMusic: flag('autoMusic'),
    functions: Array.isArray(input.functions)
      ? input.functions
          .slice(0, o.LIMITS.functions)
          .map(weddingFunction)
          .filter((f) => f !== null)
      : d.functions,
    functionsEdited: flag('functionsEdited'),
    // Sections added to the product later appear at the end, switched off or on as in the sample card.
    sections: [...sections, ...d.sections.filter((s) => !seen.has(s.id))],
  };
}
