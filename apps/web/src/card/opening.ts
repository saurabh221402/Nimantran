import type { CardState } from '@nimantran/card-schema';
import { isPainted } from '@nimantran/card-schema';
import { art, esc } from '../lib/dom';
import { diya, doorPanel, envelope } from './flat-art';
import { word } from './sections';

/** The first letter in any script, counting joined Indian letters as one. */
export const initial = (name: string, language: string): string => {
  const [first] = new Intl.Segmenter(language).segment(name.trim());
  return first?.segment ?? '';
};

/** What covers the card until the guest taps. */
export function drawOpening(card: CardState): string {
  const painted = isPainted(card.scene);
  const panel = painted
    ? `<img alt="" src="${art(card.scene, 'door')}">`
    : `<svg viewBox="0 0 260 900" preserveAspectRatio="none" aria-hidden="true">${doorPanel}</svg>`;
  const flowers = painted
    ? ['a', 'b'].map((side) => `<img class="ec ${side}" alt="" src="${art(card.scene, 'corner')}">`).join('')
    : '';
  const covers: Record<CardState['opening'], string> = {
    none: '',
    doors: `<div class="pan l">${panel}</div><div class="pan r">${panel}</div>`,
    curtain: `<div class="cur l"></div><div class="cur r"></div><div class="pel"></div>`,
    envelope: `<div class="env"><svg viewBox="0 0 520 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${envelope}</svg>${flowers}</div><div class="flap"><i></i></div>`,
    diya: `<div class="dark"></div><div class="lamp"><svg viewBox="-62 -76 124 124" aria-hidden="true">${diya(0, 0, 1.3)}</svg></div>`,
  };
  if (card.opening === 'none') return '';
  const initials = [card.firstName, card.secondName]
    .map((name) => initial(name, card.language))
    .filter(Boolean)
    .join(' & ');
  return `${covers[card.opening]}<button class="seal" id="open"><b>${esc(initials)}</b><span>${word(card, 'tapToOpen')}</span></button>`;
}
