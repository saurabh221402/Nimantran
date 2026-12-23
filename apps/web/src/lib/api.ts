import type {
  AddGuestsResponse,
  AddPhotoResponse,
  CardState,
  CreateCardResponse,
  FamilyResponse,
  GuestCardResponse,
  SaveCardRequest,
  SendReplyRequest,
} from '@nimantran/card-schema';
import { OfflineError } from '../card/reply-form';

async function call<T>(method: string, path: string, body?: Blob | object, token?: string): Promise<T> {
  const headers = new Headers();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const isPhoto = body instanceof Blob;
  if (body && !isPhoto) headers.set('Content-Type', 'application/json');
  let response: Response;
  try {
    response = await fetch(path, { method, headers, body: body && (isPhoto ? body : JSON.stringify(body)) });
  } catch {
    throw new OfflineError('No connection. Check your internet and try again.');
  }
  const answer = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(answer.error ?? 'Something went wrong. Please try again.');
  return answer;
}

export const createCard = (key: string, state: CardState) =>
  call<CreateCardResponse>('POST', '/api/cards', { key, state });
export const openCard = (slug: string, code: string) =>
  call<GuestCardResponse>('GET', `/api/cards/${slug}?${new URLSearchParams({ g: code })}`);
export const sendReply = (slug: string, reply: SendReplyRequest) =>
  call('POST', `/api/cards/${slug}/reply`, reply);

/** Everything the family's key unlocks. */
export const familyApi = (slug: string, token: string) => {
  const base = `/api/family/${slug}`;
  return {
    load: () => call<FamilyResponse>('GET', base, undefined, token),
    save: (request: SaveCardRequest) => call('PUT', base, request, token),
    wipe: () => call('DELETE', base, undefined, token),
    addPhoto: (photo: Blob) => call<AddPhotoResponse>('POST', `${base}/photos`, photo, token),
    addGuests: (guests: { name: string; seats?: number }[]) =>
      call<AddGuestsResponse>('POST', `${base}/guests`, { guests }, token),
    removeGuest: (code: string) => call('DELETE', `${base}/guests/${code}`, undefined, token),
    removeReply: (who: string) => call('DELETE', `${base}/replies/${who}`, undefined, token),
  };
};
export type FamilyApi = ReturnType<typeof familyApi>;

export const photoUrl = (slug: string, id: string): string => `/p/${slug}/${id}`;
