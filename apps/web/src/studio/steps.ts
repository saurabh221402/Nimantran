import { LANGUAGES } from '@nimantran/card-schema';
import { BLESSING_TEXT, LOCALES } from '@nimantran/i18n';
import { reviewItems } from '../family/publisher';
import { esc } from '../lib/dom';
import { fieldsFor } from './fields';
import { LABELS } from './labels';
import type { Tab } from './tabs';
import { Functions, Music, Photos, colourPairs, designTiles } from './tabs';

export interface Step {
  id: 'look' | 'names' | 'functions' | 'details' | 'finish';
  /** The word on the progress bar. */
  short: string;
  /** The part of the card to scroll to while the step is open. */
  shows?: string;
  render: Tab;
}

const intro = (title: string, text = '') =>
  `<h3 class="lead">${title}</h3>${text && `<p class="note">${text}</p>`}`;

const look: Tab = ({ editor }) => {
  const { card } = editor;
  const f = fieldsFor(card);
  return `${intro('Choose a look', 'Tap a design. Everything you type later stays when you change it.')}
    <div class="grid">${designTiles(editor)}</div>
    <h3>Colours</h3><div class="chips">${colourPairs(card)}</div>
    <h3>How the card opens</h3>${f.chips('opening', LABELS.opening)}`;
};

const names: Tab = ({ editor: { card } }) => {
  const f = fieldsFor(card);
  const languages = Object.fromEntries(LANGUAGES.map((id) => [id, LOCALES[id].name]));
  const blessings = Object.fromEntries(Object.entries(BLESSING_TEXT).map(([id, { label }]) => [id, label]));
  return `${intro('Names, date and place', 'Type names in any script you like.')}
    <h3>Language of the card</h3>${f.chips('language', languages)}
    ${f.input('firstName', 'First name', { max: 30 })}${f.input('secondName', 'Second name', { max: 30 })}
    <div class="cols"><div>${f.input('date', 'Wedding date', { type: 'date' })}</div><div>${f.input('time', 'Time', { type: 'time' })}</div></div>
    ${f.input('venue', 'Main venue and city', { max: 90 })}${f.input('hashtag', 'Hashtag (optional)', { hint: '#SauravKiMeera', max: 40 })}
    <h3>Blessing</h3>${f.chips('blessing', blessings)}${card.blessing === 'own' ? f.input('customBlessing', 'Your blessing') : ''}`;
};

const functions: Tab = (input) => `${intro('The celebrations')}${Functions(input)}`;

const details: Tab = (input) => {
  const f = fieldsFor(input.editor.card);
  return `${intro('Family and details', 'Skip anything you do not need. Guests only see what you fill in.')}
    <h3>The families</h3>${f.area('familyOne', 'First family')}${f.area('familyTwo', 'Second family')}
    ${f.area('message', 'Invitation message', LOCALES[input.editor.card.language].words.message)}${f.area('story', 'Our story')}
    <h3>Photos</h3>${Photos(input)}
    <h3>For guests</h3>${f.area('dressCode', 'What to wear')}${f.area('travel', 'Travel and stay')}
    ${f.input('liveUrl', 'Live stream link', { hint: 'https://', type: 'url', max: 300 })}${f.input('contactName', 'Contact person')}${f.input('contactPhone', 'Contact phone', { type: 'tel', max: 20 })}
    <h3>Card shop</h3>${f.input('shopName', 'Card shop name')}${f.check('showShop', 'Show the card shop name')}`;
};

const finish: Tab = (input) => {
  const items = reviewItems(input.editor.card, input.editor.photos.length);
  const list = items.length
    ? `<ul class="check">${items
        .map(
          ({ text, field }) =>
            `<li><span>${esc(text)}</span><button data-act="fix" data-v="${esc(field)}">Fix</button></li>`,
        )
        .join('')}</ul>`
    : '<p class="ok" role="status">Everything is filled in.</p>';
  return `${intro('Music and going live', 'Pick the tune, check the list, then make the card live.')}
    ${Music(input)}
    <h3>Check before guests see it</h3>${list}
    <button class="hot big" data-act="publish">Make it live</button>`;
};

export const STEPS: Step[] = [
  { id: 'look', short: 'Look', render: look },
  { id: 'names', short: 'Names', render: names },
  { id: 'functions', short: 'Functions', shows: '.ev', render: functions },
  { id: 'details', short: 'Details', shows: '.fams', render: details },
  { id: 'finish', short: 'Finish', render: finish },
];

/** Where a field lives: in the guided steps, and in the tabs of the full editor. */
export function homeOf(field: string): { step: Step['id']; tab: string } {
  if (field === 'photos') return { step: 'details', tab: 'Photos' };
  if (field === 'tune') return { step: 'finish', tab: 'Music' };
  if (['firstName', 'secondName', 'date', 'venue', 'hashtag'].includes(field))
    return { step: 'names', tab: 'Words' };
  return { step: 'details', tab: 'Words' };
}
