import type * as o from '@nimantran/card-schema';

/** English names for the choices in the editor. Typed so that a new option cannot be forgotten here. */
type Labels<T extends string> = Record<T, string>;
export const LABELS = {
  scene: {
    gulmohar: 'Gulmohar palace',
    kamal: 'Lotus lake',
    chinar: 'Chinar lake',
    raatrani: 'Raat rani night',
    kolam: 'Kolam temple',
    samundar: 'Sunset beach',
    noor: 'White marble garden',
    sarson: 'Mustard fields',
    palace: 'Rajasthani palace',
    temple: 'South temple',
    mughal: 'Mughal garden',
    beach: 'Beach mandap',
    mandala: 'Phulkari mandala',
    hills: 'Himalayan mandap',
  } satisfies Labels<o.Scene>,
  topDecor: {
    marigold: 'Marigold toran',
    mango: 'Mango leaves',
    lanterns: 'Lanterns',
    bulbs: 'Fairy lights',
    none: 'None',
  } satisfies Labels<o.TopDecor>,
  opening: {
    doors: 'Palace doors',
    curtain: 'Silk curtain',
    envelope: 'Sealed envelope',
    diya: 'Light the diya',
    none: 'No opening',
  } satisfies Labels<o.Opening>,
  falling: {
    marigold: 'Marigold',
    rose: 'Rose petals',
    leaf: 'Leaves',
    spark: 'Fireflies',
    none: 'None',
  } satisfies Labels<o.Falling>,
  fallingAmount: { 12: 'A few', 28: 'Normal', 60: 'A lot' },
  font: {
    'Great Vibes': 'Calligraphy',
    'Cormorant Upright': 'Elegant',
    'Rozha One': 'Royal',
    'Yatra One': 'Desi',
    'Berkshire Swash': 'Script',
    Marcellus: 'Modern',
  } satisfies Labels<o.Font>,
  groomOutfit: {
    sherwani: 'Sherwani',
    veshti: 'Dhoti or veshti',
    suit: 'Suit',
  } satisfies Labels<o.GroomOutfit>,
  groomHeadwear: {
    turban: 'Safa',
    topor: 'Topor',
    cap: 'Cap',
    none: 'Bare head',
  } satisfies Labels<o.GroomHeadwear>,
  brideOutfit: { lehenga: 'Lehenga', saree: 'Saree', gown: 'Gown' } satisfies Labels<o.BrideOutfit>,
  photoFrame: { arch: 'Jharokha', round: 'Round', print: 'Photo prints' } satisfies Labels<o.PhotoFrame>,
  tune: {
    sitar: 'Sitar',
    santoor: 'Santoor',
    shehnai: 'Shehnai',
    own: 'Your own song',
  } satisfies Labels<o.Tune>,
  section: {
    invite: 'Invitation message',
    count: 'Countdown',
    family: 'Families',
    story: 'Our story',
    travel: 'Travel and stay',
    photos: 'Photos',
    events: 'Functions',
    dress: 'What to wear',
    live: 'Live stream',
    rsvp: 'RSVP',
    contact: 'Contact person',
  } satisfies Labels<o.SectionId>,
};

/** Main and accent colours that look good together. */
export const COLOR_PAIRS = [
  ['#b3124f', '#f8a81c'],
  ['#8e1b2c', '#eab13a'],
  ['#0a5f6b', '#f3b13c'],
  ['#e2711d', '#ffd23f'],
  ['#1f3f8f', '#f6bd4a'],
  ['#5a2a6e', '#f0b7a4'],
  ['#0f6b4d', '#f2c14e'],
  ['#e4577a', '#ffe0a3'],
] as const;
