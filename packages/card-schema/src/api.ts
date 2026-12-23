import type { CardState } from './card';

/** What the server and the site send each other. Change both sides together. */
export interface CreateCardRequest {
  key: string;
  state: CardState;
}
export interface CreateCardResponse {
  slug: string;
  token: string;
}

export interface GuestReply {
  coming: boolean;
  people: number;
  note: string;
}
export interface GuestCardResponse {
  state: CardState;
  photos: string[];
  /** Set when the link belongs to a named guest. */
  guest: { name: string; seats: number } | null;
  reply: GuestReply | null;
}
export interface SendReplyRequest {
  coming: boolean;
  people: number;
  note: string;
  /** A named guest's code. */
  g?: string;
  /** For the shared link: a random key kept in this browser, and the typed name. */
  me?: string;
  name?: string;
}

export interface Guest {
  code: string;
  name: string;
  seats: number;
}
export interface Reply {
  who: string;
  name: string;
  coming: boolean;
  people: number;
  note: string;
  at: number;
}
export interface FamilyResponse {
  state: CardState;
  photos: string[];
  guests: Guest[];
  replies: Reply[];
}
export interface SaveCardRequest {
  state: CardState;
  photos: string[];
}
export interface AddGuestsRequest {
  guests: { name: string; seats?: number }[];
}
export interface AddGuestsResponse {
  guests: Guest[];
}
export interface AddPhotoResponse {
  id: string;
}
export interface ErrorResponse {
  error: string;
}
