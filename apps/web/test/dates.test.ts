import { describe, expect, it } from 'vitest';
import { calendarLink, formatTime, functionDay, minutesUntil, safeUrl } from '../src/lib/dates';

const card = { date: '2027-02-14', time: '19:00' };
const dates = (link: string) => new URL(link).searchParams.get('dates');

describe('dates', () => {
  it('places a function before, after or on its own date', () => {
    expect(functionDay(card, { date: '', dayOffset: -2 }).toISOString()).toContain('2027-02-12');
    expect(functionDay(card, { date: '2027-03-01', dayOffset: -2 }).toISOString()).toContain('2027-03-01');
  });
  it('counts down to India time wherever the guest is', () => {
    expect(minutesUntil(card, Date.parse('2027-02-14T13:00:00Z'))).toBe(30);
    expect(minutesUntil(card, Date.parse('2027-02-15T00:00:00Z'))).toBe(0);
  });
  it('makes timed and all-day calendar links', () => {
    expect(dates(calendarLink('Haldi', functionDay(card), '19:00', 'Jaipur'))).toBe(
      '20270214T133000Z/20270214T163000Z',
    );
    expect(dates(calendarLink('Haldi', functionDay(card), '', 'Jaipur'))).toBe('20270214/20270215');
  });
  it('leaves out a time that is not set', () => {
    expect(formatTime('', 'hi')).toBe('');
    expect(formatTime('19:00', 'en')).toMatch(/7:00/);
  });
});

describe('safeUrl', () => {
  it('allows only web addresses', () => {
    expect(safeUrl('https://youtube.com/live')).toBe('https://youtube.com/live');
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'youtube', ''])
      expect(safeUrl(bad)).toBe('');
  });
});
