import type { CardState, FunctionType, TemplateId } from '@nimantran/card-schema';
import { FUNCTION_TYPES, LANGUAGES, SCENES, TEMPLATES, TEMPLATE_IDS } from '@nimantran/card-schema';
import { BLESSING_TEXT, LOCALES } from '@nimantran/i18n';
import { paletteStyle } from '../lib/color';
import { formatDay, formatTime, functionDay } from '../lib/dates';
import { esc, pressed } from '../lib/dom';
import type { Editor } from './editor';
import { fieldsFor } from './fields';
import { COLOR_PAIRS, LABELS } from './labels';
import { scenePicture } from './pictures';

/** What every page of the editor is given to draw itself. */
export interface PageInput {
  editor: Editor;
  hasSong: boolean;
  /** True when the family is editing a card that guests can already see. */
  live: boolean;
}
export type Render = (input: PageInput) => string;

/** Groups and functions the person has opened. They stay open when the page is drawn again after a change. */
export const openMore = new Set<string>();
export const openFunctions = new WeakSet<object>();

/** Less common settings, one line until they are needed. */
export const more = (id: string, title: string, body: string): string =>
  `<details class="box fold" data-more="${id}" ${openMore.has(id) ? 'open' : ''}><summary><b>${title}</b></summary>${body}</details>`;

const moveButtons = (kind: 'function' | 'section', i: number, count: number, name: string) =>
  `<button data-act="${kind}-up" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move ${esc(name)} up">Up</button><button data-act="${kind}-down" data-i="${i}" ${i < count - 1 ? '' : 'disabled'} aria-label="Move ${esc(name)} down">Down</button>`;
const tile = (attributes: string, on: boolean, style: string, picture: string, name: string) =>
  `<button class="tile" ${attributes} ${pressed(on)}><span style="${style}">${picture}</span>${esc(name)}</button>`;

/** The ready-made designs as pictures to tap, and a button for a surprise. */
export const designs = (editor: Editor): string =>
  `<div class="grid">${TEMPLATE_IDS.map((id: TemplateId) => {
    const { name, look } = TEMPLATES[id];
    return tile(
      `data-act="template" data-v="${id}"`,
      editor.card.template === id,
      paletteStyle(look),
      scenePicture(look.scene),
      name,
    );
  }).join('')}</div>
  <div class="chips" style="margin-top:12px"><button data-act="surprise">Surprise me</button></div>`;

export const colours = (card: CardState): string => {
  const f = fieldsFor(card);
  const pairs = COLOR_PAIRS.map(
    ([main, accent], i) =>
      `<button class="pal" data-act="colors" data-i="${i}" aria-label="Colour pair ${i + 1}" ${pressed(card.mainColor === main && card.accentColor === accent)} style="background:linear-gradient(120deg,${main} 50%,${accent} 50%)"></button>`,
  ).join('');
  return `<div class="chips">${pairs}</div><div class="cols">${f.color('mainColor', 'Main colour')}${f.color('accentColor', 'Second colour')}</div>`;
};

export const opening = (card: CardState): string => {
  const f = fieldsFor(card);
  return `${f.chips('opening', LABELS.opening)}<div class="chips" style="margin-top:12px"><button data-act="replay">Play the opening</button></div>
    ${f.check('scratchDate', 'Hide the date under a gold scratch panel')}`;
};

/** The painted place and the look of the lettering and the air around it. */
export const style = (card: CardState): string => {
  const f = fieldsFor(card);
  const scenes = SCENES.map((id) =>
    tile(
      `data-set="scene" data-v="${id}"`,
      card.scene === id,
      paletteStyle(card),
      scenePicture(id),
      LABELS.scene[id],
    ),
  );
  return `<h3>Scene</h3><div class="grid">${scenes.join('')}</div>
    <h3>Time</h3>${f.chips('night', { false: 'Day', true: 'Night' })}
    <h3>Decoration at the top</h3>${f.chips('topDecor', LABELS.topDecor)}
    <h3>Falling through the air</h3>${f.chips('falling', LABELS.falling)}
    <h3>How much</h3>${f.chips('fallingAmount', LABELS.fallingAmount)}
    <h3>Lettering</h3>${f.chips('font', LABELS.font)}${f.check('depth', '3D depth when the pointer or finger moves')}`;
};

export const couple = (card: CardState): string => {
  const f = fieldsFor(card);
  return `${f.check('showCouple', 'Show the couple')}
    <h3>Groom’s outfit</h3>${f.chips('groom.outfit', LABELS.groomOutfit)}<h3>Groom’s head</h3>${f.chips('groom.headwear', LABELS.groomHeadwear)}
    <div class="cols">${f.color('groom.outfitColor', 'Outfit')}${f.color('groom.headwearColor', 'Safa')}</div>${f.check('groom.beard', 'Beard')}
    <h3>Groom’s skin tone</h3>${f.skin('groom.skin')}
    <h3>Bride’s outfit</h3>${f.chips('bride.outfit', LABELS.brideOutfit)}
    <div class="cols">${f.color('bride.outfitColor', 'Outfit')}${f.color('bride.accentColor', 'Blouse and dupatta')}</div>${f.check('bride.veil', 'Dupatta or veil over the head')}
    <h3>Bride’s skin tone</h3>${f.skin('bride.skin')}`;
};

/** For shops with many customers: cards kept by name in this browser. */
export const saved = ({ saved: items }: Editor): string => {
  const list = items.map(
    (item, i) =>
      `<div class="box line"><b>${esc(item.name)}</b><button data-act="open" data-i="${i}">Open</button><button data-act="forget" data-i="${i}">Delete</button></div>`,
  );
  return `<div class="line"><input id="sname" maxlength="40" placeholder="Customer or card name" aria-label="Card name"><button data-act="save" class="hot">Save</button></div>${list.join('')}
    <p class="note" id="smsg" role="status">Saved in this browser only. Photos and songs are not included.</p><div class="chips"><button data-act="reset">Start a new card</button></div>`;
};

export const names = (card: CardState): string => {
  const f = fieldsFor(card);
  const languages = Object.fromEntries(LANGUAGES.map((id) => [id, LOCALES[id].name]));
  const blessings = Object.fromEntries(Object.entries(BLESSING_TEXT).map(([id, { label }]) => [id, label]));
  return `<h3>Language of the card</h3>${f.chips('language', languages)}
    ${f.input('firstName', 'First name', { max: 30 })}${f.input('secondName', 'Second name', { max: 30 })}
    <div class="cols"><div>${f.input('date', 'Wedding date', { type: 'date' })}</div><div>${f.input('time', 'Time', { type: 'time' })}</div></div>
    ${f.input('venue', 'Main venue and city', { max: 90 })}${f.input('hashtag', 'Hashtag (optional)', { hint: '#AaravKiMeera', max: 40 })}
    <h3>Blessing</h3>${f.chips('blessing', blessings)}${card.blessing === 'own' ? f.input('customBlessing', 'Your blessing') : ''}`;
};

/** The functions the shops add most often, as one-tap buttons. */
const QUICK_FUNCTIONS: FunctionType[] = ['haldi', 'mehndi', 'sangeet', 'engagement', 'reception'];

export const functions = ({ card }: Editor): string => {
  const f = fieldsFor(card);
  const names = LOCALES.en.functions;
  const boxes = card.functions.map((fn, i) => {
    const at = `functions.${i}.`;
    const title = fn.name || names[fn.type];
    const day = functionDay(card, fn);
    // What the family sees at a glance, so most functions never need to be opened.
    const glance = [
      formatDay(day, 'en', { weekday: 'short', day: 'numeric', month: 'short' }),
      formatTime(fn.time, 'en'),
      fn.venue || card.venue,
    ]
      .filter(Boolean)
      .join(' · ');
    return `<details class="box fold fn" data-fn="${i}" ${openFunctions.has(fn) ? 'open' : ''}><summary><b>${esc(title)}</b><span>${esc(glance)}</span></summary>
      <div class="line">${moveButtons('function', i, card.functions.length, title)}<button data-act="function-remove" data-i="${i}">Remove</button></div>
      ${f.select(
        at + 'type',
        'Function',
        FUNCTION_TYPES.map((type: FunctionType) => [type, names[type]]),
      )}
      ${f.input(at + 'name', 'Different name (optional)', { hint: LOCALES[card.language].functions[fn.type], max: 40 })}
      <div class="cols"><div><label for="i-${at}date">Date</label><input type="date" id="i-${at}date" data-in="${at}date" value="${day.toISOString().slice(0, 10)}"></div><div>${f.input(at + 'time', 'Time', { type: 'time' })}</div></div>
      ${f.input(at + 'venue', 'Venue', { hint: card.venue, max: 90 })}${f.input(at + 'dress', 'What to wear (optional)', { hint: 'Yellow' })}
      ${f.select(at + 'side', 'Who is it for', [
        ['', 'All guests'],
        ['first', `${card.firstName}’s side`],
        ['second', `${card.secondName}’s side`],
      ])}</details>`;
  });
  const quick = QUICK_FUNCTIONS.map(
    (type) => `<button data-act="function-quick" data-v="${type}">+ ${names[type]}</button>`,
  ).join('');
  return `<p class="note">Tap a function to change its date, time or place. A function with no venue uses the main venue.</p>${boxes.join('')}
    <h3>Add another</h3><div class="chips">${quick}<button class="hot" data-act="function-add">Add a function</button></div>`;
};

export const photos = ({ card, photos: list }: Editor): string => {
  const thumbs = list.map(
    (src, i) =>
      `<div><img alt="Photo ${i + 1}" src="${esc(src)}"><button data-act="photo-remove" data-i="${i}">Remove</button></div>`,
  );
  return `<label for="pf">Add up to 8 photos</label><input id="pf" type="file" accept="image/*" multiple>
    <div class="mini">${thumbs.join('')}</div><p class="note" id="pmsg" role="status">${list.length ? '' : 'The card shows sample pictures until you add your own.'}</p>
    <h3>Frame</h3>${fieldsFor(card).chips('photoFrame', LABELS.photoFrame)}`;
};

/** Switch parts of the card on or off, and put them in the order the family wants. */
export const parts = ({ sections }: CardState): string => {
  const f = fieldsFor({ sections });
  const rows = sections.map(
    ({ id }, i) =>
      `<div class="line">${f.check(`sections.${i}.on`, LABELS.section[id])}${moveButtons('section', i, sections.length, LABELS.section[id])}</div>`,
  );
  return `<p class="note">Switch parts on or off, and move them into the order you want.</p>${rows.join('')}`;
};

export const music = ({ editor: { card }, hasSong }: PageInput): string => {
  const f = fieldsFor(card);
  const own = `<label for="mf">Choose a song</label><input id="mf" type="file" accept="audio/*"><p class="note" id="mmsg" role="status">${hasSong ? 'Your song is ready. ' : ''}The song stays only until you close this page. Use music you have the right to share.</p>`;
  return `<h3>Tune</h3>${f.chips('tune', LABELS.tune)}${card.tune === 'own' ? own : f.check('dholBeat', 'Add dhol beat')}${f.check('autoMusic', 'Start music when the card opens')}
    <div class="chips" style="margin-top:12px"><button data-act="music">Play or stop</button></div>`;
};
