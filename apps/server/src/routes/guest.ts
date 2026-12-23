import type { GuestCardResponse } from '@nimantran/card-schema';
import { LIMITS } from '@nimantran/card-schema';
import type { Env, Routes } from '../context';
import { findCard } from '../context';
import { Fail, json, limitRate, readBody } from '../http';
import { cleanText, wholeNumber } from '../input';

const findGuest = (env: Env, slug: string, code: string) =>
  env.DB.prepare('SELECT name, seats FROM guests WHERE slug = ? AND code = ?')
    .bind(slug, code)
    .first<{ name: string; seats: number }>();

export const guestRoutes: Routes = {
  async 'GET /api/cards/:slug'({ env, slug, url }) {
    const card = await findCard(env, slug);
    if (!card) throw new Fail(404, 'This card was not found.');
    const code = url.searchParams.get('g') ?? '';
    const guest = code ? await findGuest(env, slug, code) : null;
    const reply = guest
      ? await env.DB.prepare('SELECT coming, people, note FROM replies WHERE slug = ? AND who = ?')
          .bind(slug, code)
          .first<{ coming: number; people: number; note: string }>()
      : null;
    return json<GuestCardResponse>({
      state: JSON.parse(card.state),
      photos: JSON.parse(card.photos),
      guest,
      reply: reply && { ...reply, coming: reply.coming === 1 },
    });
  },

  async 'POST /api/cards/:slug/reply'({ env, request, slug }) {
    await limitRate(env.RL_WRITE, request, slug);
    const data = await readBody(request, 5_000);
    if (!(await findCard(env, slug))) throw new Fail(404, 'This card was not found.');
    if (typeof data.coming !== 'boolean') throw new Fail(400, 'Please choose yes or no.');

    const replier = data.g ? await namedGuest(env, slug, String(data.g)) : await openGuest(env, slug, data);
    const people = data.coming ? wholeNumber(data.people, 1, replier.seats) : 0;
    await env.DB.prepare(
      `INSERT INTO replies (slug, who, name, coming, people, note, at) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (slug, who) DO UPDATE SET
         name = excluded.name, coming = excluded.coming, people = excluded.people, note = excluded.note, at = excluded.at`,
    )
      .bind(
        slug,
        replier.who,
        replier.name,
        data.coming ? 1 : 0,
        people,
        cleanText(data.note, LIMITS.note),
        Date.now(),
      )
      .run();
    return json({ ok: true, people });
  },
};

interface Replier {
  who: string;
  name: string;
  seats: number;
}
async function namedGuest(env: Env, slug: string, code: string): Promise<Replier> {
  const guest = await findGuest(env, slug, code);
  if (!guest) throw new Fail(404, 'This guest link is no longer valid.');
  return { who: code, ...guest };
}
/** Someone using the shared link. Their browser keeps a random key, so they can change their reply. */
async function openGuest(env: Env, slug: string, data: Record<string, unknown>): Promise<Replier> {
  if (typeof data.me !== 'string' || !/^[a-z0-9]{20,40}$/.test(data.me))
    throw new Fail(400, 'That could not be read.');
  const name = cleanText(data.name, LIMITS.guestName);
  if (!name) throw new Fail(400, 'Please add your name.');
  const who = 'me-' + data.me;
  const others = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM replies WHERE slug = ?1 AND who <> ?2 AND who LIKE 'me-%'",
  )
    .bind(slug, who)
    .first<number>('n');
  if ((others ?? 0) >= LIMITS.openReplies) throw new Fail(409, 'This card cannot take more replies.');
  return { who, name, seats: LIMITS.people };
}
