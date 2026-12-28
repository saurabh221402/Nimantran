import type { Bride, CardState, Groom, WeddingFunction } from './card';
import { CARD_VERSION } from './card';
import type { FunctionType, PaintedScene } from './options';
import { PAINTED, SECTIONS } from './options';

export const SKIN_TONES = ['#f3c9a5', '#dfa679', '#c08457', '#8d5a3a'] as const;

type Look = Pick<
  CardState,
  | 'scene'
  | 'topDecor'
  | 'mainColor'
  | 'accentColor'
  | 'night'
  | 'opening'
  | 'falling'
  | 'font'
  | 'blessing'
  | 'showCouple'
  | 'groom'
  | 'bride'
>;
export type Collection = 'mahal' | 'south' | 'nikah' | 'nature';
export interface Template {
  name: string;
  collection: Collection;
  look: Look;
  functions: [FunctionType, number, string][];
}

const groom = (
  outfit: Groom['outfit'],
  headwear: Groom['headwear'],
  outfitColor: string,
  headwearColor: string,
  skin: 0 | 1 | 2 | 3,
  beard = true,
): Groom => ({ outfit, headwear, outfitColor, headwearColor, skin: SKIN_TONES[skin], beard });
const bride = (
  outfit: Bride['outfit'],
  veil: boolean,
  outfitColor: string,
  accentColor: string,
  skin: 0 | 1 | 2 | 3,
): Bride => ({ outfit, veil, outfitColor, accentColor, skin: SKIN_TONES[skin] });
const painted = (
  scene: PaintedScene,
  look: Pick<Look, 'font' | 'blessing' | 'opening' | 'falling' | 'groom' | 'bride'>,
): Look => ({
  scene,
  topDecor: 'none',
  mainColor: PAINTED[scene].main,
  accentColor: PAINTED[scene].accent,
  night: PAINTED[scene].dark,
  showCouple: false,
  ...look,
});

/** The gallery, in the order customers see it. Keys are stored in cards, so never rename one. */
export const TEMPLATES = {
  gulmohar: {
    name: 'Gulmohar Mahal',
    collection: 'mahal',
    look: painted('gulmohar', {
      font: 'Great Vibes',
      blessing: 'ganesh',
      opening: 'doors',
      falling: 'rose',
      groom: groom('sherwani', 'turban', '#f7e6c4', '#c4122f', 1),
      bride: bride('lehenga', true, '#c4122f', '#e2502c', 0),
    }),
    functions: [
      ['haldi', -2, '10:00'],
      ['sangeet', -1, '19:00'],
      ['wedding', 0, '19:30'],
      ['reception', 1, '20:00'],
    ],
  },
  kamal: {
    name: 'Kamal Talab',
    collection: 'mahal',
    look: painted('kamal', {
      font: 'Cormorant Upright',
      blessing: 'ganesh',
      opening: 'envelope',
      falling: 'rose',
      groom: groom('sherwani', 'turban', '#fff3e6', '#d98a9c', 0),
      bride: bride('lehenga', true, '#e58ea0', '#fbd9dc', 0),
    }),
    functions: [
      ['mehndi', -1, '16:00'],
      ['sangeet', -1, '20:00'],
      ['wedding', 0, '18:00'],
    ],
  },
  raatrani: {
    name: 'Raat Rani',
    collection: 'mahal',
    look: painted('raatrani', {
      font: 'Great Vibes',
      blessing: 'none',
      opening: 'doors',
      falling: 'spark',
      groom: groom('sherwani', 'turban', '#24245a', '#f0c766', 1),
      bride: bride('lehenga', true, '#5a3a9a', '#f0c766', 1),
    }),
    functions: [
      ['engagement', -1, '19:00'],
      ['wedding', 0, '20:00'],
      ['reception', 1, '20:00'],
    ],
  },
  samundar: {
    name: 'Samundar Saanjh',
    collection: 'nature',
    look: painted('samundar', {
      font: 'Great Vibes',
      blessing: 'none',
      opening: 'envelope',
      falling: 'rose',
      groom: groom('suit', 'none', '#e9d8bc', '#e9d8bc', 1),
      bride: bride('lehenga', false, '#f6a5b2', '#fbd3d0', 1),
    }),
    functions: [
      ['mehndi', -1, '16:00'],
      ['wedding', 0, '17:00'],
      ['reception', 0, '20:00'],
    ],
  },
  kolam: {
    name: 'Kolam Kovil',
    collection: 'south',
    look: painted('kolam', {
      font: 'Yatra One',
      blessing: 'ganesh',
      opening: 'doors',
      falling: 'marigold',
      groom: groom('veshti', 'none', '#fff3d6', '#eab13a', 2),
      bride: bride('saree', false, '#c2185b', '#0f6b4d', 1),
    }),
    functions: [
      ['engagement', -1, '18:00'],
      ['wedding', 0, '07:30'],
      ['reception', 0, '19:00'],
    ],
  },
  noor: {
    name: 'Safed Noor',
    collection: 'nikah',
    look: painted('noor', {
      font: 'Cormorant Upright',
      blessing: 'bismillah',
      opening: 'doors',
      falling: 'rose',
      groom: groom('sherwani', 'cap', '#f4ead2', '#ffffff', 0),
      bride: bride('lehenga', true, '#2f6a60', '#e9bd62', 0),
    }),
    functions: [
      ['mehndi', -1, '17:00'],
      ['nikah', 0, '17:00'],
      ['walima', 1, '20:00'],
    ],
  },
  sarson: {
    name: 'Sarson De Khet',
    collection: 'mahal',
    look: painted('sarson', {
      font: 'Rozha One',
      blessing: 'onkar',
      opening: 'doors',
      falling: 'marigold',
      groom: groom('sherwani', 'turban', '#fff0d2', '#d81b60', 0),
      bride: bride('lehenga', true, '#c2185b', '#0f6b4d', 0),
    }),
    functions: [
      ['sangeet', -1, '19:30'],
      ['baraat', 0, '09:00'],
      ['anand', 0, '11:00'],
      ['reception', 0, '20:00'],
    ],
  },
  chinar: {
    name: 'Chinar Shikara',
    collection: 'nature',
    look: painted('chinar', {
      font: 'Marcellus',
      blessing: 'none',
      opening: 'curtain',
      falling: 'leaf',
      groom: groom('sherwani', 'turban', '#22395f', '#e2711d', 0),
      bride: bride('lehenga', true, '#8f3a1c', '#e0a03c', 0),
    }),
    functions: [
      ['mehndi', -1, '15:00'],
      ['wedding', 0, '16:30'],
      ['reception', 0, '20:30'],
    ],
  },
  shahi: {
    name: 'Shahi Rajasthan',
    collection: 'mahal',
    look: {
      scene: 'palace',
      topDecor: 'marigold',
      mainColor: '#b3124f',
      accentColor: '#f8a81c',
      night: false,
      opening: 'doors',
      falling: 'marigold',
      font: 'Rozha One',
      blessing: 'ganesh',
      showCouple: true,
      groom: groom('sherwani', 'turban', '#f7e6c4', '#c4122f', 1),
      bride: bride('lehenga', true, '#c4122f', '#e2502c', 0),
    },
    functions: [
      ['haldi', -2, '10:00'],
      ['sangeet', -1, '19:00'],
      ['wedding', 0, '19:30'],
      ['reception', 1, '20:00'],
    ],
  },
  dakshin: {
    name: 'Dakshin temple',
    collection: 'south',
    look: {
      scene: 'temple',
      topDecor: 'mango',
      mainColor: '#8e1b2c',
      accentColor: '#eab13a',
      night: false,
      opening: 'diya',
      falling: 'marigold',
      font: 'Yatra One',
      blessing: 'ganesh',
      showCouple: true,
      groom: groom('veshti', 'none', '#fff3d6', '#eab13a', 2),
      bride: bride('saree', false, '#c2185b', '#0f6b4d', 1),
    },
    functions: [
      ['engagement', -1, '18:00'],
      ['wedding', 0, '07:30'],
      ['reception', 0, '19:00'],
    ],
  },
  nikahnight: {
    name: 'Noor-e-nikah',
    collection: 'nikah',
    look: {
      scene: 'mughal',
      topDecor: 'lanterns',
      mainColor: '#0a5f6b',
      accentColor: '#e9bd62',
      night: true,
      opening: 'envelope',
      falling: 'spark',
      font: 'Marcellus',
      blessing: 'bismillah',
      showCouple: true,
      groom: groom('sherwani', 'cap', '#f4ead2', '#ffffff', 0),
      bride: bride('lehenga', true, '#8e1b3c', '#b8325a', 0),
    },
    functions: [
      ['mehndi', -1, '17:00'],
      ['nikah', 0, '17:00'],
      ['walima', 1, '20:00'],
    ],
  },
  sagar: {
    name: 'Sagar kinare',
    collection: 'nature',
    look: {
      scene: 'beach',
      topDecor: 'bulbs',
      mainColor: '#dd4f42',
      accentColor: '#ffc857',
      night: false,
      opening: 'curtain',
      falling: 'rose',
      font: 'Berkshire Swash',
      blessing: 'none',
      showCouple: true,
      groom: groom('suit', 'none', '#23406b', '#23406b', 1),
      bride: bride('lehenga', false, '#f6a5b2', '#fbd3d0', 1),
    },
    functions: [
      ['mehndi', -1, '16:00'],
      ['wedding', 0, '17:00'],
      ['reception', 0, '20:00'],
    ],
  },
  punjab: {
    name: 'Punjabi phulkari',
    collection: 'mahal',
    look: {
      scene: 'mandala',
      topDecor: 'marigold',
      mainColor: '#d8481c',
      accentColor: '#ffd23f',
      night: false,
      opening: 'doors',
      falling: 'marigold',
      font: 'Yatra One',
      blessing: 'onkar',
      showCouple: true,
      groom: groom('sherwani', 'turban', '#fff0d2', '#d81b60', 0),
      bride: bride('lehenga', true, '#c2185b', '#0f6b4d', 0),
    },
    functions: [
      ['sangeet', -1, '19:30'],
      ['baraat', 0, '09:00'],
      ['anand', 0, '11:00'],
      ['reception', 0, '20:00'],
    ],
  },
  bangla: {
    name: 'Bangla biye',
    collection: 'mahal',
    look: {
      scene: 'palace',
      topDecor: 'mango',
      mainColor: '#a50f26',
      accentColor: '#f2c14e',
      night: true,
      opening: 'curtain',
      falling: 'rose',
      font: 'Rozha One',
      blessing: 'none',
      showCouple: true,
      groom: groom('veshti', 'topor', '#fff3d6', '#ffffff', 1, false),
      bride: bride('saree', true, '#c4122f', '#c4122f', 1),
    },
    functions: [
      ['haldi', 0, '09:00'],
      ['wedding', 0, '20:00'],
      ['reception', 2, '19:00'],
    ],
  },
  pahadi: {
    name: 'Pahadi mandap',
    collection: 'nature',
    look: {
      scene: 'hills',
      topDecor: 'bulbs',
      mainColor: '#3b62b0',
      accentColor: '#f6bd4a',
      night: false,
      opening: 'envelope',
      falling: 'leaf',
      font: 'Marcellus',
      blessing: 'ganesh',
      showCouple: true,
      groom: groom('sherwani', 'turban', '#22395f', '#e2711d', 0, false),
      bride: bride('lehenga', true, '#d1345b', '#f6bd4a', 0),
    },
    functions: [
      ['mehndi', -1, '15:00'],
      ['wedding', 0, '16:30'],
      ['reception', 0, '20:30'],
    ],
  },
  midnight: {
    name: 'Midnight mandala',
    collection: 'mahal',
    look: {
      scene: 'mandala',
      topDecor: 'lanterns',
      mainColor: '#6a2c70',
      accentColor: '#f0b7a4',
      night: true,
      opening: 'diya',
      falling: 'spark',
      font: 'Berkshire Swash',
      blessing: 'none',
      showCouple: true,
      groom: groom('suit', 'none', '#241a33', '#241a33', 1),
      bride: bride('gown', false, '#ffffff', '#f0b7a4', 1),
    },
    functions: [
      ['engagement', -1, '19:00'],
      ['wedding', 0, '18:00'],
      ['reception', 0, '21:00'],
    ],
  },
} satisfies Record<string, Template>;
export type TemplateId = keyof typeof TEMPLATES;
export const TEMPLATE_IDS = Object.keys(TEMPLATES) as TemplateId[];
export const isTemplate = (id: string): id is TemplateId => Object.hasOwn(TEMPLATES, id);

export const templateFunctions = (id: TemplateId): WeddingFunction[] =>
  (TEMPLATES[id].functions as Template['functions']).map(([type, dayOffset, time]) => ({
    type,
    name: '',
    dayOffset,
    date: '',
    time,
    venue: '',
    dress: '',
    side: '',
  }));

/** Applies a design's look. Names, dates and words that the family typed are kept. */
export function applyTemplate(state: CardState, id: TemplateId): CardState {
  return {
    ...state,
    ...structuredClone(TEMPLATES[id].look as Look),
    template: id,
    functions: state.functionsEdited ? state.functions : templateFunctions(id),
  };
}

/** A complete example card. The studio warns when any of its sample words are about to go live. */
export const SAMPLE_CARD: CardState = {
  version: CARD_VERSION,
  template: 'gulmohar',
  ...(TEMPLATES.gulmohar.look as Look),
  fallingAmount: 28,
  depth: true,
  scratchDate: false,
  language: 'en',
  customBlessing: '',
  firstName: 'Saurav',
  secondName: 'Meera',
  date: '2027-02-14',
  time: '19:30',
  venue: 'Rajwada Gardens, Jaipur',
  hashtag: '',
  message: '',
  familyOne: 'Sunita & Rajesh Mehta',
  familyTwo: 'Kavita & Anil Kapoor',
  story:
    'We met over chai at a friend’s wedding, argued about the best street food in the city, and have been sharing plates ever since.',
  travel:
    'Nearest airport: Jaipur, 40 minutes by car.\nRooms are held for our guests at the hotel next to the venue.',
  dressCode: 'Bright Indian colours, and shoes you can dance in.',
  liveUrl: 'https://www.youtube.com/',
  contactName: 'Rohan, brother of the bride',
  contactPhone: '+91 00000 00000',
  shopName: 'Your card shop',
  showShop: true,
  photoFrame: 'arch',
  tune: 'sitar',
  dholBeat: true,
  autoMusic: false,
  functions: templateFunctions('gulmohar'),
  functionsEdited: false,
  sections: SECTIONS.map((id) => ({ id, on: !['live', 'dress', 'contact', 'travel'].includes(id) })),
};
