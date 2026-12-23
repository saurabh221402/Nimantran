import type { CardState } from '@nimantran/card-schema';
import { PAINTED, isPainted } from '@nimantran/card-schema';

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const hex = (color: number[]): string =>
  '#' + color.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

export const mix = (a: string, b: string, amount: number): string => {
  const to = rgb(b);
  return hex(rgb(a).map((v, i) => v + (to[i]! - v) * amount));
};
const luminance = (color: string): number => {
  const [r, g, b] = rgb(color).map((v) =>
    v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
  ) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG contrast between two colours, from 1 to 21. */
export const contrast = (a: string, b: string): number => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** Moves a colour towards another until it can be read on the background. */
const readable = (color: string, towards: string, background: string, wanted: number): string => {
  let result = color;
  for (let i = 0; i < 20 && contrast(result, background) < wanted; i++) result = mix(result, towards, 0.12);
  return result;
};

type Look = Pick<CardState, 'scene' | 'mainColor' | 'accentColor' | 'night'>;
export const isDark = (card: Look): boolean =>
  card.night || (isPainted(card.scene) && PAINTED[card.scene].dark);

/** Works out every colour on the card from the two the family picks, so any pair stays readable. */
export function palette(card: Look): Record<string, string> {
  const { mainColor: main, accentColor: accent, night } = card;
  const painted = isPainted(card.scene);
  const midnight = '#0b0820';
  const sky = night ? mix(main, midnight, 0.68) : main;
  const deep = readable(mix(main, '#16020c', 0.36), '#12020a', '#ffffff', 7);
  const ink = readable(mix(main, '#1a0610', 0.6), '#12020a', '#ffffff', 11);
  const onSky = painted
    ? isDark(card)
      ? '#fff9ea'
      : deep
    : contrast(sky, '#ffffff') >= 3.6
      ? '#ffffff'
      : ink;
  const joiner = painted ? (isDark(card) ? accent : main) : contrast(sky, accent) >= 3 ? accent : onSky;
  return {
    main,
    main2: main,
    gold: accent,
    sky,
    deep,
    ink,
    on: onSky,
    onand: joiner,
    ongold: contrast(accent, ink) >= 4.5 ? ink : '#ffffff',
    far: night ? mix(sky, '#ffffff', 0.17) : mix(main, '#ffffff', 0.26),
    orb: night ? mix(accent, sky, 0.42) : accent,
    cream: mix(accent, '#ffffff', night ? 0.68 : 0.84),
    pale: mix(accent, '#ffffff', painted ? 0.91 : 0.87),
    leaf: night ? '#0f5a48' : '#17805a',
    sea: night ? mix('#0e4a63', midnight, 0.3) : mix('#1c93ad', main, 0.12),
    sand: night ? '#8d7556' : '#f1d6a0',
  };
}
export const paletteStyle = (card: Look): string =>
  Object.entries(palette(card))
    .map(([name, value]) => `--${name}:${value}`)
    .join(';');
