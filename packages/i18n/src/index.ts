import type { Blessing, FunctionType, Language } from '@nimantran/card-schema';
import bn from './locales/bn.json' with { type: 'json' };
import en from './locales/en.json' with { type: 'json' };
import gu from './locales/gu.json' with { type: 'json' };
import hi from './locales/hi.json' with { type: 'json' };
import mr from './locales/mr.json' with { type: 'json' };
import pa from './locales/pa.json' with { type: 'json' };
import ta from './locales/ta.json' with { type: 'json' };
import te from './locales/te.json' with { type: 'json' };

export type WordKey = keyof typeof en.words;
export interface Locale {
  name: string;
  /** The Google font that carries this script. */
  font: string;
  words: Record<WordKey, string>;
  functions: Record<FunctionType, string>;
}

/** The words that the card itself shows. */
export const LOCALES: Record<Language, Locale> = { en, hi, mr, gu, pa, bn, ta, te };
/** Turn a language to true only after a native speaker has checked it. */
export const REVIEWED: Record<Language, boolean> = {
  en: true,
  hi: false,
  mr: false,
  gu: false,
  pa: false,
  bn: false,
  ta: false,
  te: false,
};

export const BLESSING_TEXT: Record<Blessing, { label: string; text: string }> = {
  none: { label: 'None', text: '' },
  ganesh: { label: 'Shri Ganesh', text: '॥ श्री गणेशाय नमः ॥' },
  bismillah: { label: 'Bismillah', text: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ' },
  onkar: { label: 'Ik Onkar', text: 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥' },
  jain: { label: 'Jai Jinendra', text: '॥ जय जिनेन्द्र ॥' },
  murugan: { label: 'Om Muruga', text: 'ஓம் முருகா' },
  christian: { label: 'Christian', text: 'Love never fails' },
  own: { label: 'Your own', text: '' },
};
