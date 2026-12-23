import type { CardState, SectionId, WeddingFunction } from '@nimantran/card-schema';
import { isPainted } from '@nimantran/card-schema';
import type { WordKey } from '@nimantran/i18n';
import { LOCALES } from '@nimantran/i18n';
import { calendarLink, formatDay, formatTime, functionDay, mapLink, safeUrl } from '../lib/dates';
import { art, esc, pressed } from '../lib/dom';
import { couple, flower, icon } from './flat-art';

export interface SectionInput {
  card: CardState;
  photos: string[];
  /** The side a guest tapped, when functions are split between the families. */
  side: '' | 'first' | 'second';
  /** The studio shows example pictures until photos are added. Guests never see them. */
  showExamplePhotos: boolean;
}

export const word = (card: CardState, key: WordKey): string => esc(LOCALES[card.language].words[key]);
const heading = (card: CardState, key: WordKey) => `<h2>${word(card, key)}</h2>`;
const block = (inner: string, kind = '') =>
  `<section class="sec ${kind}"><div class="rv">${inner}</div></section>`;
const outside = (href: string, label: string, kind = '') =>
  `<a ${kind && `class="${kind}" `}target="_blank" rel="noopener" href="${esc(href)}">${label}</a>`;

function examplePhoto(card: CardState, i: number): string {
  if (isPainted(card.scene)) {
    const [scale, x, y] = [
      [1.5, -60, -20],
      [2.3, -55, -40],
      [1, 20, 45],
    ][i]!;
    return `<svg viewBox="0 0 300 400" aria-hidden="true"><image href="${art(card.scene, 'bg')}" x="-60" y="-300" width="420" height="808"/><g filter="url(#wash)" transform="translate(${x} ${y}) scale(${scale})">${couple(card)}</g></svg>`;
  }
  const [back, scale, x, y] = (
    [
      ['--sky', 1.5, -60, -20],
      ['--gold', 2.3, -55, -40],
      ['--far', 1.6, -70, -30],
    ] as const
  )[i]!;
  return `<svg viewBox="0 0 300 400" aria-hidden="true"><rect width="300" height="400" fill="var(${back})"/><g opacity=".25">${flower(150, 150, 190, 16, 'var(--cream)', 'var(--gold)')}</g><g transform="translate(${x} ${y}) scale(${scale})">${couple(card)}</g></svg>`;
}

function functionCard(card: CardState, fn: WeddingFunction): string {
  const place = fn.venue || card.venue;
  const name = fn.name || LOCALES[card.language].functions[fn.type];
  const day = functionDay(card, fn);
  const when = formatDay(day, card.language, { weekday: 'short', day: 'numeric', month: 'long' });
  const time = formatTime(fn.time, card.language);
  const picture = isPainted(card.scene)
    ? `<img class="evp" alt="" loading="lazy" width="480" height="440" src="${art('ev', fn.type)}">`
    : icon(fn.type);
  return `<div class="ev rv">${picture}<div><h3>${esc(name)}</h3><p>${esc(when)}${time && ', ' + esc(time)}<br>${esc(place)}${
    fn.dress && `<br>${word(card, 'whatToWear')}: ${esc(fn.dress)}`
  }</p>${place && outside(mapLink(place), word(card, 'directions'))}${outside(
    calendarLink(`${name}: ${card.firstName} & ${card.secondName}`, day, fn.time, place),
    word(card, 'addToCalendar'),
  )}</div></div>`;
}

/** One function per section. An empty string leaves the section out. */
const DRAW: Record<SectionId, (input: SectionInput) => string> = {
  invite: ({ card }) =>
    block(
      `${heading(card, 'invited')}<p class="guestn" id="guestname"></p><p class="pre">${esc(card.message) || word(card, 'message')}</p>`,
    ),
  count: () => `<section class="sec gold"><div class="count rv" id="count"></div></section>`,
  family: ({ card }) =>
    card.familyOne || card.familyTwo
      ? block(
          `${heading(card, 'withLoveFrom')}<div class="fams"><p>${esc(card.familyOne)}</p><p>${esc(card.familyTwo)}</p></div>`,
        )
      : '',
  story: ({ card }) =>
    card.story ? block(`${heading(card, 'ourStory')}<p class="pre">${esc(card.story)}</p>`, 'main') : '',
  travel: ({ card }) =>
    card.travel ? block(`${heading(card, 'gettingThere')}<p class="pre">${esc(card.travel)}</p>`) : '',
  photos: ({ card, photos, showExamplePhotos }) => {
    if (!photos.length && !showExamplePhotos) return '';
    const items = photos.length
      ? photos.map((src) => `<img alt="" src="${esc(src)}">`)
      : [0, 1, 2].map((i) => examplePhoto(card, i));
    return `<section class="sec">${heading(card, 'ourMoments')}<div class="pics f-${card.photoFrame}" tabindex="0">${items.map((item) => `<div>${item}</div>`).join('')}</div></section>`;
  },
  events: ({ card, side }) => {
    if (!card.functions.length) return '';
    const split = card.functions.some((fn) => fn.side);
    const shown = card.functions.filter((fn) => !split || !side || !fn.side || fn.side === side);
    const choose = (
      [
        ['first', card.firstName],
        ['second', card.secondName],
      ] as const
    )
      .map(([id, name]) => `<button data-side="${id}" ${pressed(side === id)}>${esc(name)}</button>`)
      .join('');
    return `<section class="sec evs">${heading(card, 'celebrations')}${
      split ? `<p>${word(card, 'whoseSide')}</p><div class="row sides">${choose}</div>` : ''
    }${shown.map((fn) => functionCard(card, fn)).join('')}</section>`;
  },
  dress: ({ card }) =>
    card.dressCode
      ? block(`${heading(card, 'whatToWear')}<p class="pre">${esc(card.dressCode)}</p>`, 'gold')
      : '',
  live: ({ card }) => {
    const url = safeUrl(card.liveUrl);
    return url ? block(heading(card, 'cannotBeThere') + outside(url, word(card, 'watchLive'), 'btn')) : '';
  },
  rsvp: () => `<section class="sec main" id="rsvp"></section>`,
  contact: ({ card }) => {
    if (!card.contactName && !card.contactPhone) return '';
    const number = card.contactPhone.replace(/[^+\d]/g, '');
    return block(
      `${heading(card, 'needHelp')}<p>${esc(card.contactName)}<br><b>${esc(card.contactPhone)}</b></p>${number && `<a class="btn" href="tel:${number}">${word(card, 'call')}</a>`}`,
    );
  },
};

export function drawSections(input: SectionInput): string {
  const { card } = input;
  const sections = card.sections.filter((section) => section.on).map((section) => DRAW[section.id](input));
  const footer =
    card.showShop && card.shopName
      ? `<footer class="foot">${word(card, 'invitationBy')}<b>${esc(card.shopName)}</b></footer>`
      : '';
  return sections.join('') + footer;
}
