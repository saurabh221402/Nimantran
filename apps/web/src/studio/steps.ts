import { reviewItems } from '../family/publisher';
import { esc } from '../lib/dom';
import { fieldsFor } from './fields';
import type { Render } from './sections';
import {
  colours,
  couple,
  designs,
  functions,
  more,
  music,
  names,
  opening,
  parts,
  photos,
  saved,
  style,
} from './sections';

/** One screen of the editor. A family's live card also gets pages for guests and replies. */
export interface Step {
  id: string;
  /** The word on the progress bar. */
  short: string;
  /** A page is not part of the order of steps, so it has no number or Back and Next. */
  page?: string;
  /** The part of the card to scroll to while the step is open. */
  shows?: string;
  render: Render;
}

const intro = (title: string, text = '') =>
  `<h3 class="lead">${title}</h3>${text && `<p class="note">${text}</p>`}`;

const look: Render = ({ editor }) => {
  const { card } = editor;
  return `${intro('Choose a look', 'Tap a design. Everything you type stays when you change it.')}
    ${designs(editor)}
    <h3>Colours</h3>${colours(card)}
    <h3>How the card opens</h3>${opening(card)}
    ${more('style', 'Scene and style', style(card))}
    ${more('couple', 'The couple’s looks', couple(card))}
    ${more('saved', 'Saved cards', saved(editor))}`;
};

const namesStep: Render = ({ editor: { card } }) =>
  `${intro('Names, date and place', 'Type names in any script you like.')}${names(card)}`;

const functionsStep: Render = ({ editor }) => `${intro('The celebrations')}${functions(editor)}`;

const details: Render = ({ editor }) => {
  const { card } = editor;
  const f = fieldsFor(card);
  return `${intro('Family and details', 'Skip anything you do not need. Guests only see what you fill in.')}
    <h3>The families</h3>${f.area('familyOne', 'First family')}${f.area('familyTwo', 'Second family')}
    ${f.area('message', 'Invitation message')}${f.area('story', 'Our story')}
    <h3>Photos</h3>${photos(editor)}
    <h3>For guests</h3>${f.area('dressCode', 'What to wear')}${f.area('travel', 'Travel and stay')}
    ${f.input('liveUrl', 'Live stream link', { hint: 'https://', type: 'url', max: 300 })}${f.input('contactName', 'Contact person')}${f.input('contactPhone', 'Contact phone', { type: 'tel', max: 20 })}
    <h3>Card shop</h3>${f.input('shopName', 'Card shop name')}${f.check('showShop', 'Show the card shop name')}
    ${more('parts', 'Parts of the card', parts(card))}`;
};

const finish: Render = (input) => {
  const { editor, live } = input;
  const items = reviewItems(editor.card, editor.photos.length);
  const list = items.length
    ? `<ul class="check">${items
        .map(
          ({ text, field }) =>
            `<li><span>${esc(text)}</span><button data-act="fix" data-v="${esc(field)}">Fix</button></li>`,
        )
        .join('')}</ul>`
    : '<p class="ok" role="status">Everything is filled in.</p>';
  const goal = live ? 'update the live card' : 'make the card live';
  return `${intro(live ? 'Music and updating' : 'Music and going live', `Pick the tune, check the list, then ${goal}.`)}
    ${music(input)}
    <h3>Check before guests see it</h3>${list}
    <button class="hot big" data-act="publish">${live ? 'Update live card' : 'Make it live'}</button>`;
};

export const STEPS: Step[] = [
  { id: 'look', short: 'Look', render: look },
  { id: 'names', short: 'Names', render: namesStep },
  { id: 'functions', short: 'Functions', shows: '.ev', render: functionsStep },
  { id: 'details', short: 'Details', shows: '.fams', render: details },
  { id: 'finish', short: 'Finish', render: finish },
];

/** Which step a field lives in, so the go-live list can take someone to it. */
export function stepOf(field: string): string {
  if (field === 'tune') return 'finish';
  if (['firstName', 'secondName', 'date', 'venue', 'hashtag'].includes(field)) return 'names';
  return 'details';
}
