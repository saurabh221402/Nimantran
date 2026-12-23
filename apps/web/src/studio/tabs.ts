import type { FunctionType, TemplateId } from '@nimantran/card-schema';
import { FUNCTION_TYPES, LANGUAGES, SCENES, TEMPLATES, TEMPLATE_IDS } from '@nimantran/card-schema';
import { BLESSING_TEXT, LOCALES } from '@nimantran/i18n';
import { paletteStyle } from '../lib/color';
import { functionDay } from '../lib/dates';
import { esc, pressed } from '../lib/dom';
import type { Editor } from './editor';
import { fieldsFor } from './fields';
import { COLOR_PAIRS, LABELS } from './labels';
import { scenePicture } from './pictures';

export interface TabInput {
  editor: Editor;
  hasSong: boolean;
}
export type Tab = (input: TabInput) => string;

const moveButtons = (kind: 'function' | 'section', i: number, count: number, name: string) =>
  `<button data-act="${kind}-up" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move ${esc(name)} up">Up</button><button data-act="${kind}-down" data-i="${i}" ${i < count - 1 ? '' : 'disabled'} aria-label="Move ${esc(name)} down">Down</button>`;
const tile = (attributes: string, on: boolean, style: string, picture: string, name: string) =>
  `<button class="tile" ${attributes} ${pressed(on)}><span style="${style}">${picture}</span>${esc(name)}</button>`;

const Designs: Tab = ({ editor }) => {
  const designs = TEMPLATE_IDS.map((id: TemplateId) => {
    const { name, look } = TEMPLATES[id];
    return tile(
      `data-act="template" data-v="${id}"`,
      editor.card.template === id,
      paletteStyle(look),
      scenePicture(look.scene),
      name,
    );
  });
  const saved = editor.saved.map(
    (item, i) =>
      `<div class="box line"><b>${esc(item.name)}</b><button data-act="open" data-i="${i}">Open</button><button data-act="forget" data-i="${i}">Delete</button></div>`,
  );
  return `<h3>Ready-made designs</h3><div class="grid">${designs.join('')}</div>
    <p class="note">Choosing a design keeps the names, dates and words you typed.</p>
    <div class="chips" style="margin-top:12px"><button data-act="surprise" class="hot">Surprise me</button></div>
    <h3>Saved cards</h3><div class="line"><input id="sname" maxlength="40" placeholder="Customer or card name" aria-label="Card name"><button data-act="save" class="hot">Save</button></div>${saved.join('')}
    <p class="note" id="smsg" role="status">Saved in this browser only. Photos and songs are not included.</p><div class="chips"><button data-act="reset">Start again</button></div>`;
};

const Scene: Tab = ({ editor: { card } }) => {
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
  const pairs = COLOR_PAIRS.map(
    ([main, accent], i) =>
      `<button class="pal" data-act="colors" data-i="${i}" aria-label="Colour pair ${i + 1}" ${pressed(card.mainColor === main && card.accentColor === accent)} style="background:linear-gradient(120deg,${main} 50%,${accent} 50%)"></button>`,
  );
  return `<h3>Scene</h3><div class="grid">${scenes.join('')}</div>
    <h3>Time</h3>${f.chips('night', { false: 'Day', true: 'Night' })}
    <h3>Colours</h3><div class="chips">${pairs.join('')}</div><div class="cols">${f.color('mainColor', 'Main colour')}${f.color('accentColor', 'Second colour')}</div>
    <h3>Decoration at the top</h3>${f.chips('topDecor', LABELS.topDecor)}
    <h3>Falling through the air</h3>${f.chips('falling', LABELS.falling)}
    <h3>How much</h3>${f.chips('fallingAmount', LABELS.fallingAmount)}
    <h3>Lettering</h3>${f.chips('font', LABELS.font)}${f.check('depth', '3D depth when the pointer or finger moves')}`;
};

const Opening: Tab = ({ editor: { card } }) => {
  const f = fieldsFor(card);
  return `<h3>How the card opens</h3>${f.chips('opening', LABELS.opening)}
    <div class="chips" style="margin-top:14px"><button data-act="replay" class="hot">Play opening</button></div>
    ${f.check('scratchDate', 'Hide the date under a gold scratch panel')}${f.check('autoMusic', 'Start music when the card opens')}`;
};

const Couple: Tab = ({ editor: { card } }) => {
  const f = fieldsFor(card);
  return `${f.check('showCouple', 'Show the couple')}
    <h3>Groom’s outfit</h3>${f.chips('groom.outfit', LABELS.groomOutfit)}<h3>Groom’s head</h3>${f.chips('groom.headwear', LABELS.groomHeadwear)}
    <div class="cols">${f.color('groom.outfitColor', 'Outfit')}${f.color('groom.headwearColor', 'Safa')}</div>${f.check('groom.beard', 'Beard')}
    <h3>Groom’s skin tone</h3>${f.skin('groom.skin')}
    <h3>Bride’s outfit</h3>${f.chips('bride.outfit', LABELS.brideOutfit)}
    <div class="cols">${f.color('bride.outfitColor', 'Outfit')}${f.color('bride.accentColor', 'Blouse and dupatta')}</div>${f.check('bride.veil', 'Dupatta or veil over the head')}
    <h3>Bride’s skin tone</h3>${f.skin('bride.skin')}`;
};

const Words: Tab = ({ editor: { card } }) => {
  const f = fieldsFor(card);
  const languages = Object.fromEntries(LANGUAGES.map((id) => [id, LOCALES[id].name]));
  const blessings = Object.fromEntries(Object.entries(BLESSING_TEXT).map(([id, { label }]) => [id, label]));
  return `<h3>Language</h3>${f.chips('language', languages)}<p class="note">This changes the card’s own wording. Type names in any script you like.</p>
    ${f.input('firstName', 'First name', { max: 30 })}${f.input('secondName', 'Second name', { max: 30 })}
    <div class="cols"><div>${f.input('date', 'Wedding date', { type: 'date' })}</div><div>${f.input('time', 'Time', { type: 'time' })}</div></div>
    ${f.input('venue', 'Main venue and city', { max: 90 })}${f.input('hashtag', 'Hashtag', { hint: '#AaravKiMeera', max: 40 })}
    <h3>Blessing</h3>${f.chips('blessing', blessings)}${card.blessing === 'own' ? f.input('customBlessing', 'Your blessing') : ''}
    ${f.area('message', 'Invitation message', LOCALES[card.language].words.message)}${f.area('familyOne', 'First family')}${f.area('familyTwo', 'Second family')}
    ${f.area('story', 'Our story')}${f.area('dressCode', 'What to wear')}${f.area('travel', 'Travel and stay')}
    ${f.input('liveUrl', 'Live stream link', { hint: 'https://', type: 'url', max: 300 })}${f.input('contactName', 'Contact person')}${f.input('contactPhone', 'Contact phone', { type: 'tel', max: 20 })}
    ${f.input('shopName', 'Card shop name')}${f.check('showShop', 'Show the card shop name')}`;
};

const Functions: Tab = ({ editor: { card } }) => {
  const f = fieldsFor(card);
  const names = LOCALES.en.functions;
  const boxes = card.functions.map((fn, i) => {
    const at = `functions.${i}.`;
    const title = fn.name || names[fn.type];
    const day = functionDay(card, fn).toISOString().slice(0, 10);
    return `<div class="box"><div class="line"><b>${esc(title)}</b>${moveButtons('function', i, card.functions.length, title)}<button data-act="function-remove" data-i="${i}">Remove</button></div>
      ${f.select(
        at + 'type',
        'Function',
        FUNCTION_TYPES.map((type: FunctionType) => [type, names[type]]),
      )}
      ${f.input(at + 'name', 'Different name (optional)', { hint: LOCALES[card.language].functions[fn.type], max: 40 })}
      <div class="cols"><div><label for="i-${at}date">Date</label><input type="date" id="i-${at}date" data-in="${at}date" value="${day}"></div><div>${f.input(at + 'time', 'Time', { type: 'time' })}</div></div>
      ${f.input(at + 'venue', 'Venue', { hint: card.venue, max: 90 })}${f.input(at + 'dress', 'What to wear (optional)', { hint: 'Yellow' })}
      ${f.select(at + 'side', 'Who is it for', [
        ['', 'All guests'],
        ['first', `${card.firstName}’s side`],
        ['second', `${card.secondName}’s side`],
      ])}</div>`;
  });
  return `${boxes.join('')}<div class="chips" style="margin-top:14px"><button class="hot" data-act="function-add">Add a function</button></div>`;
};

const Sections: Tab = ({ editor: { card } }) => {
  const f = fieldsFor(card);
  const rows = card.sections.map(
    ({ id }, i) =>
      `<div class="box line">${f.check(`sections.${i}.on`, LABELS.section[id])}${moveButtons('section', i, card.sections.length, LABELS.section[id])}</div>`,
  );
  return `<p class="note">Switch parts on or off, and move them into the order you want.</p>${rows.join('')}`;
};

const Photos: Tab = ({ editor: { card, photos } }) => {
  const list = photos.map(
    (src, i) =>
      `<div><img alt="Photo ${i + 1}" src="${esc(src)}"><button data-act="photo-remove" data-i="${i}">Remove</button></div>`,
  );
  return `<h3>Frame</h3>${fieldsFor(card).chips('photoFrame', LABELS.photoFrame)}<label for="pf">Add up to 8 photos</label><input id="pf" type="file" accept="image/*" multiple>
    <div class="mini">${list.join('')}</div><p class="note" id="pmsg" role="status">${photos.length ? '' : 'The card shows sample pictures until you add your own.'}</p>`;
};

const Music: Tab = ({ editor: { card }, hasSong }) => {
  const f = fieldsFor(card);
  const own = `<label for="mf">Choose a song</label><input id="mf" type="file" accept="audio/*"><p class="note" id="mmsg" role="status">${hasSong ? 'Your song is ready. ' : ''}The song stays only until you close this page. Use music you have the right to share.</p>`;
  return `<h3>Tune</h3>${f.chips('tune', LABELS.tune)}${card.tune === 'own' ? own : f.check('dholBeat', 'Add dhol beat')}${f.check('autoMusic', 'Start music when the card opens')}
    <div class="chips" style="margin-top:12px"><button class="hot" data-act="music">Play or stop</button></div>`;
};

export const TABS: Record<string, Tab> = {
  Designs,
  Scene,
  Opening,
  Couple,
  Words,
  Functions,
  Sections,
  Photos,
  Music,
};
