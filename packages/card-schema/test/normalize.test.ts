import { describe, expect, it } from 'vitest';
import { LIMITS, SAMPLE_CARD, TEMPLATE_IDS, applyTemplate, isDate, isTime, normalizeCard } from '../src';

describe('normalizeCard', () => {
  it('keeps a valid card exactly as it is', () => {
    for (const id of TEMPLATE_IDS) {
      const card = applyTemplate(SAMPLE_CARD, id);
      expect(normalizeCard(JSON.parse(JSON.stringify(card)))).toEqual(card);
    }
  });
  it.each([null, undefined, 7, 'x', []])('falls back to the sample card for %j', (bad) => {
    expect(normalizeCard(bad)).toEqual(SAMPLE_CARD);
  });
  it('replaces bad values and drops unknown fields', () => {
    const card = normalizeCard({
      scene: 'constructor',
      mainColor: 'red;}',
      date: '2027-02-31',
      time: '25:00',
      groom: 'no',
      firstName: 5,
      evil: 1,
      functions: [{ type: 'nope' }, { type: 'nikah', time: '17:00', dayOffset: 1e9, side: 'both' }, null],
      sections: [{ id: 'rsvp', on: 1 }, { id: 'rsvp', on: true }, { id: 'zzz' }],
    });
    expect(card).toMatchObject({
      scene: 'gulmohar',
      mainColor: SAMPLE_CARD.mainColor,
      date: SAMPLE_CARD.date,
      time: SAMPLE_CARD.time,
      firstName: SAMPLE_CARD.firstName,
    });
    expect(card).not.toHaveProperty('evil');
    expect(card.functions).toEqual([
      { type: 'nikah', name: '', dayOffset: 60, date: '', time: '17:00', venue: '', dress: '', side: '' },
    ]);
    expect(card.sections[0]).toEqual({ id: 'rsvp', on: false });
    expect(card.sections).toHaveLength(SAMPLE_CARD.sections.length);
  });
  it('limits long text and long lists', () => {
    const card = normalizeCard({ story: 'x'.repeat(5000), functions: Array(99).fill({ type: 'puja' }) });
    expect(card.story).toHaveLength(LIMITS.longText);
    expect(card.functions).toHaveLength(LIMITS.functions);
  });
  it('allows an empty time but not a wrong one', () => {
    expect(normalizeCard({ time: '' }).time).toBe('');
    expect(isTime('24:00')).toBe(false);
    expect(isDate('2028-02-29')).toBe(true);
  });
});

describe('applyTemplate', () => {
  it('keeps what the family typed, and their functions once edited', () => {
    const mine = { ...SAMPLE_CARD, firstName: 'Kabir', functionsEdited: true, functions: [] };
    const card = applyTemplate(mine, 'noor');
    expect(card).toMatchObject({ firstName: 'Kabir', scene: 'noor', template: 'noor', functions: [] });
    expect(applyTemplate(SAMPLE_CARD, 'noor').functions.map((f) => f.type)).toEqual([
      'mehndi',
      'nikah',
      'walima',
    ]);
  });
});
