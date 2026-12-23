import { FUNCTION_TYPES, LANGUAGES } from '@nimantran/card-schema';
import { describe, expect, it } from 'vitest';
import { LOCALES } from '../src';

describe.each(LANGUAGES)('%s', (language) => {
  const locale = LOCALES[language];
  it('names itself in its own script', () => {
    expect(locale.name).not.toBe(locale.words.yourName);
    if (language !== 'en') expect(locale.name).not.toMatch(/[a-z]/i);
  });
  it('has every word and function name', () => {
    expect(Object.keys(locale.words).sort()).toEqual(Object.keys(LOCALES.en.words).sort());
    expect(Object.keys(locale.functions).sort()).toEqual([...FUNCTION_TYPES].sort());
    for (const word of [...Object.values(locale.words), ...Object.values(locale.functions)]) {
      expect(word.trim()).toBe(word);
      expect(word).not.toBe('');
    }
  });
});
