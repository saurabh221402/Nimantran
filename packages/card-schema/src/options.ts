/** Every choice a card can hold. The studio, the renderer and the server all read these lists. */
export const PAINTED_SCENES = [
  'gulmohar',
  'kamal',
  'chinar',
  'raatrani',
  'kolam',
  'samundar',
  'noor',
  'sarson',
] as const;
export const DRAWN_SCENES = ['palace', 'temple', 'mughal', 'beach', 'mandala', 'hills'] as const;
export const SCENES = [...PAINTED_SCENES, ...DRAWN_SCENES] as const;
export const TOP_DECORS = ['marigold', 'mango', 'lanterns', 'bulbs', 'none'] as const;
export const OPENINGS = ['doors', 'curtain', 'envelope', 'diya', 'none'] as const;
export const FALLING = ['marigold', 'rose', 'leaf', 'spark', 'none'] as const;
export const FONTS = [
  'Great Vibes',
  'Cormorant Upright',
  'Rozha One',
  'Yatra One',
  'Berkshire Swash',
  'Marcellus',
] as const;
export const GROOM_OUTFITS = ['sherwani', 'veshti', 'suit'] as const;
export const GROOM_HEADWEAR = ['turban', 'topor', 'cap', 'none'] as const;
export const BRIDE_OUTFITS = ['lehenga', 'saree', 'gown'] as const;
export const PHOTO_FRAMES = ['arch', 'round', 'print'] as const;
export const TUNES = ['sitar', 'santoor', 'shehnai', 'own'] as const;
export const LANGUAGES = ['en', 'hi', 'mr', 'gu', 'pa', 'bn', 'ta', 'te'] as const;
export const BLESSINGS = [
  'none',
  'ganesh',
  'bismillah',
  'onkar',
  'jain',
  'murugan',
  'christian',
  'own',
] as const;
export const FUNCTION_TYPES = [
  'engagement',
  'tilak',
  'haldi',
  'mehndi',
  'puja',
  'sangeet',
  'baraat',
  'wedding',
  'nikah',
  'anand',
  'walima',
  'reception',
] as const;
export const SECTIONS = [
  'invite',
  'count',
  'family',
  'story',
  'travel',
  'photos',
  'events',
  'dress',
  'live',
  'rsvp',
  'contact',
] as const;
export const SIDES = ['', 'first', 'second'] as const;

export type PaintedScene = (typeof PAINTED_SCENES)[number];
export type DrawnScene = (typeof DRAWN_SCENES)[number];
export type Scene = (typeof SCENES)[number];
export type TopDecor = (typeof TOP_DECORS)[number];
export type Opening = (typeof OPENINGS)[number];
export type Falling = (typeof FALLING)[number];
export type Font = (typeof FONTS)[number];
export type GroomOutfit = (typeof GROOM_OUTFITS)[number];
export type GroomHeadwear = (typeof GROOM_HEADWEAR)[number];
export type BrideOutfit = (typeof BRIDE_OUTFITS)[number];
export type PhotoFrame = (typeof PHOTO_FRAMES)[number];
export type Tune = (typeof TUNES)[number];
export type Language = (typeof LANGUAGES)[number];
export type Blessing = (typeof BLESSINGS)[number];
export type FunctionType = (typeof FUNCTION_TYPES)[number];
export type SectionId = (typeof SECTIONS)[number];
export type Side = (typeof SIDES)[number];

/** Colours that suit each painted scene, and whether its sky is dark. */
export const PAINTED: Record<PaintedScene, { main: string; accent: string; dark: boolean }> = {
  gulmohar: { main: '#b5323a', accent: '#dba23c', dark: false },
  kamal: { main: '#a8476a', accent: '#c99a4a', dark: false },
  chinar: { main: '#8f3a1c', accent: '#e0a03c', dark: false },
  raatrani: { main: '#3b3585', accent: '#f0c766', dark: true },
  kolam: { main: '#8e2420', accent: '#e5a62e', dark: false },
  samundar: { main: '#c2453f', accent: '#e3a63c', dark: false },
  noor: { main: '#2f6a60', accent: '#c99a3c', dark: false },
  sarson: { main: '#b3261e', accent: '#eeb422', dark: false },
};
export const isPainted = (scene: Scene): scene is PaintedScene => scene in PAINTED;

export const LIMITS = {
  stateBytes: 60_000,
  photoBytes: 1_500_000,
  photos: 8,
  functions: 20,
  guests: 1500,
  guestsPerRequest: 300,
  openReplies: 1500,
  people: 50,
  shortText: 60,
  venue: 90,
  url: 300,
  longText: 600,
  guestName: 80,
  note: 300,
} as const;
