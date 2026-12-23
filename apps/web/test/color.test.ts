import { describe, expect, it } from 'vitest';
import { SCENES, isPainted } from '@nimantran/card-schema';
import { contrast, mix, palette } from '../src/lib/color';

describe('palette', () => {
  const colors = ['#000000', '#ffffff', '#b3124f', '#f8a81c', '#ffd23f', '#1f3f8f', '#7f7f7f'];
  const flat = SCENES.filter((scene) => !isPainted(scene));

  it('keeps text readable for any pair of colours', () => {
    for (const scene of flat.slice(0, 2))
      for (const night of [false, true])
        for (const mainColor of colors)
          for (const accentColor of colors) {
            const p = palette({ scene, mainColor, accentColor, night });
            expect(contrast(p.deep!, '#ffffff')).toBeGreaterThanOrEqual(7);
            expect(contrast(p.ink!, '#ffffff')).toBeGreaterThanOrEqual(11);
            expect(contrast(p.ongold!, p.gold!)).toBeGreaterThanOrEqual(3);
            // Names on the cover are large text.
            expect(contrast(p.on!, p.sky!)).toBeGreaterThanOrEqual(3);
          }
  });
  it('mixes and measures colours', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
  });
});
