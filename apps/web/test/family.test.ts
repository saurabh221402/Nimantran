import { describe, expect, it } from 'vitest';
import { SAMPLE_CARD } from '@nimantran/card-schema';
import { initial } from '../src/card/opening';
import { reviewCard, reviewItems } from '../src/family/publisher';
import { parseGuests, toCsv } from '../src/family/share';

describe('guest lists', () => {
  it('reads names with and without seats', () => {
    expect(parseGuests('Sharma family, 4\n\n Riya Sen \nPatel, Surat\nNani\t2')).toEqual([
      { name: 'Sharma family', seats: 4 },
      { name: 'Riya Sen' },
      { name: 'Patel, Surat' },
      { name: 'Nani', seats: 2 },
    ]);
  });
  it('stops a guest from putting a formula in the spreadsheet', () => {
    expect(toCsv([['=1+1', 'say "hi"', 3]])).toBe(`"'=1+1","say ""hi""","3"`);
  });
});

describe('reviewCard', () => {
  it('lists sample text that guests would see', () => {
    expect(reviewCard(SAMPLE_CARD, 1).join()).toContain('First name');
  });
  it('says which field each note is about, so it can be fixed in one tap', () => {
    const fields = reviewItems(SAMPLE_CARD, 0).map((item) => item.field);
    expect(fields).toEqual(expect.arrayContaining(['firstName', 'venue', 'date', 'photos']));
  });
  it('is quiet about sections that are off', () => {
    const card = { ...SAMPLE_CARD, sections: [] };
    expect(reviewCard(card, 0).join()).not.toMatch(/photo|Our story/);
  });
});

it('keeps joined Indian letters together in the seal', () => {
  expect(initial('क्षितिज', 'hi').length).toBeGreaterThan(1);
  expect(initial('', 'hi')).toBe('');
});
