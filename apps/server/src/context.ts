import { hash, sameSecret } from './secrets';
import { Fail } from './http';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  RL_WRITE?: RateLimit;
  RL_MAKE?: RateLimit;
  MAKER_KEY?: string;
}
export interface CardRow {
  slug: string;
  token_hash: string;
  state: string;
  photos: string;
}
export interface Context {
  env: Env;
  request: Request;
  url: URL;
  /** The card in the address, or an empty string. */
  slug: string;
  /** The second part of the address, such as a guest code or a photo. */
  id: string;
}
/** Keys look like `GET /api/cards/:slug`. */
export type Routes = Record<string, (context: Context) => Promise<Response>>;

export const findCard = (env: Env, slug: string): Promise<CardRow | null> =>
  env.DB.prepare('SELECT slug, token_hash, state, photos FROM cards WHERE slug = ?')
    .bind(slug)
    .first<CardRow>();

/** Every family route calls this first. The key travels in a header, and only its hash is stored. */
export async function requireFamily({ env, request, slug }: Context): Promise<CardRow> {
  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '');
  const card = await findCard(env, slug);
  // The same answer for a wrong key and a missing card, so links cannot be probed.
  if (!card || !token || !(await sameSecret(card.token_hash, await hash(token)))) {
    throw new Fail(403, 'This family link is not valid.');
  }
  return card;
}
