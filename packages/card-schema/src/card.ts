import type {
  Blessing,
  BrideOutfit,
  Falling,
  Font,
  FunctionType,
  GroomHeadwear,
  GroomOutfit,
  Language,
  Opening,
  PhotoFrame,
  Scene,
  SectionId,
  Side,
  TopDecor,
  Tune,
} from './options';

export const CARD_VERSION = 1;

export interface Groom {
  outfit: GroomOutfit;
  headwear: GroomHeadwear;
  outfitColor: string;
  headwearColor: string;
  skin: string;
  beard: boolean;
}
export interface Bride {
  outfit: BrideOutfit;
  veil: boolean;
  outfitColor: string;
  accentColor: string;
  skin: string;
}
export interface WeddingFunction {
  type: FunctionType;
  /** Shown in place of the translated name when filled in. */
  name: string;
  /** Days from the wedding date. Used until the family picks an exact date. */
  dayOffset: number;
  date: string;
  time: string;
  /** Falls back to the main venue when empty. */
  venue: string;
  dress: string;
  side: Side;
}

/** Everything the family can change about a card. Stored as JSON, so only add optional-safe fields. */
export interface CardState {
  version: number;
  template: string;
  scene: Scene;
  topDecor: TopDecor;
  mainColor: string;
  accentColor: string;
  night: boolean;
  opening: Opening;
  falling: Falling;
  fallingAmount: number;
  font: Font;
  depth: boolean;
  scratchDate: boolean;
  showCouple: boolean;
  groom: Groom;
  bride: Bride;
  language: Language;
  blessing: Blessing;
  customBlessing: string;
  firstName: string;
  secondName: string;
  date: string;
  time: string;
  venue: string;
  hashtag: string;
  message: string;
  familyOne: string;
  familyTwo: string;
  story: string;
  travel: string;
  dressCode: string;
  liveUrl: string;
  contactName: string;
  contactPhone: string;
  shopName: string;
  showShop: boolean;
  photoFrame: PhotoFrame;
  tune: Tune;
  dholBeat: boolean;
  autoMusic: boolean;
  functions: WeddingFunction[];
  /** True once the family edits the functions, so choosing a design no longer replaces them. */
  functionsEdited: boolean;
  sections: { id: SectionId; on: boolean }[];
}
