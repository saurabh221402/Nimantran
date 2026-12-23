import type { CreateCardResponse } from '@nimantran/card-schema';
import type { Routes } from '../context';
import { Fail, json, limitRate, readBody } from '../http';
import { cardFrom } from '../input';
import { hash, random, sameSecret } from '../secrets';

const forAddress = (name: string): string =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 14);

export const cardRoutes: Routes = {
  /** Making a card needs the maker key, which stays with the business. */
  async 'POST /api/cards'({ env, request }) {
    await limitRate(env.RL_MAKE, request);
    const data = await readBody(request);
    if (!env.MAKER_KEY || !(await sameSecret(String(data.key ?? ''), env.MAKER_KEY))) {
      throw new Fail(403, 'That maker key is not right.');
    }
    const { card, json: state } = cardFrom(data.state);
    const token = random(40);
    // The random part keeps the address from being guessed. Names only make it friendly.
    const slug = [forAddress(card.firstName), forAddress(card.secondName), random(10)]
      .filter(Boolean)
      .join('-');
    const now = Date.now();
    await env.DB.prepare(
      'INSERT INTO cards (slug, token_hash, state, created, updated) VALUES (?, ?, ?, ?, ?)',
    )
      .bind(slug, await hash(token), state, now, now)
      .run();
    return json<CreateCardResponse>({ slug, token }, 201);
  },
};
