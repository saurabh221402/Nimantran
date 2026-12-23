import type {
  AddGuestsResponse,
  AddPhotoResponse,
  FamilyResponse,
  Guest,
  Reply,
} from '@nimantran/card-schema';
import { LIMITS } from '@nimantran/card-schema';
import type { Env, Routes } from '../context';
import { requireFamily } from '../context';
import { Fail, json, readBody } from '../http';
import { cardFrom, cleanText, wholeNumber } from '../input';
import { random } from '../secrets';

const count = async (env: Env, table: 'photos' | 'guests', slug: string): Promise<number> =>
  (await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE slug = ?`).bind(slug).first<number>('n')) ??
  0;

export const familyRoutes: Routes = {
  async 'GET /api/family/:slug'(context) {
    const { env, slug } = context;
    const card = await requireFamily(context);
    const [guests, replies] = await Promise.all([
      env.DB.prepare('SELECT code, name, seats FROM guests WHERE slug = ? ORDER BY created, rowid')
        .bind(slug)
        .all<Guest>(),
      env.DB.prepare(
        'SELECT who, name, coming, people, note, at FROM replies WHERE slug = ? ORDER BY at DESC',
      )
        .bind(slug)
        .all<Omit<Reply, 'coming'> & { coming: number }>(),
    ]);
    return json<FamilyResponse>({
      state: JSON.parse(card.state),
      photos: JSON.parse(card.photos),
      guests: guests.results,
      replies: replies.results.map((reply) => ({ ...reply, coming: reply.coming === 1 })),
    });
  },

  /** Saves the card for guests, and deletes photos that are no longer on it. */
  async 'PUT /api/family/:slug'(context) {
    const { env, request, slug } = context;
    await requireFamily(context);
    const data = await readBody(request);
    const { json: state } = cardFrom(data.state);
    const asked = (Array.isArray(data.photos) ? data.photos : []).map(String).slice(0, LIMITS.photos);
    const stored = await env.DB.prepare('SELECT id FROM photos WHERE slug = ?')
      .bind(slug)
      .all<{ id: string }>();
    const known = new Set(stored.results.map((photo) => photo.id));
    const photos = JSON.stringify(asked.filter((id) => known.has(id)));
    await env.DB.batch([
      env.DB.prepare('UPDATE cards SET state = ?, photos = ?, updated = ? WHERE slug = ?').bind(
        state,
        photos,
        Date.now(),
        slug,
      ),
      env.DB.prepare('DELETE FROM photos WHERE slug = ? AND id NOT IN (SELECT value FROM json_each(?))').bind(
        slug,
        photos,
      ),
    ]);
    return json({ ok: true });
  },

  async 'DELETE /api/family/:slug'(context) {
    const { env, slug } = context;
    await requireFamily(context);
    await env.DB.batch(
      ['replies', 'guests', 'photos', 'cards'].map((table) =>
        env.DB.prepare(`DELETE FROM ${table} WHERE slug = ?`).bind(slug),
      ),
    );
    return json({ ok: true });
  },

  async 'POST /api/family/:slug/photos'(context) {
    const { env, request, slug } = context;
    await requireFamily(context);
    const tooLarge = new Fail(413, 'That photo is too large.');
    if (Number(request.headers.get('content-length')) > LIMITS.photoBytes) throw tooLarge;
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length > LIMITS.photoBytes) throw tooLarge;
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff)
      throw new Fail(415, 'Only photos can be added.');
    // Twice the limit, because new photos arrive before the card is saved without the old ones.
    if ((await count(env, 'photos', slug)) >= LIMITS.photos * 2) {
      throw new Fail(409, 'Too many photos. Update the card, then try again.');
    }
    const id = random(16);
    await env.DB.prepare('INSERT INTO photos (slug, id, body) VALUES (?, ?, ?)')
      .bind(slug, id, bytes.buffer)
      .run();
    return json<AddPhotoResponse>({ id }, 201);
  },

  async 'POST /api/family/:slug/guests'(context) {
    const { env, request, slug } = context;
    await requireFamily(context);
    const data = await readBody(request);
    const guests: Guest[] = (Array.isArray(data.guests) ? data.guests : [])
      .slice(0, LIMITS.guestsPerRequest)
      .map((guest: { name?: unknown; seats?: unknown } | null) => ({
        code: random(10),
        name: cleanText(guest?.name, LIMITS.guestName),
        seats: wholeNumber(guest?.seats ?? 10, 1, LIMITS.people),
      }))
      .filter((guest) => guest.name);
    if (!guests.length) throw new Fail(400, 'Please add at least one name.');
    if ((await count(env, 'guests', slug)) + guests.length > LIMITS.guests) {
      throw new Fail(409, `A card can hold ${LIMITS.guests} guest names.`);
    }
    // One statement for the whole list, because each request may only run a limited number.
    await env.DB.prepare(
      `INSERT INTO guests (slug, code, name, seats, created)
       SELECT ?1, json_extract(value, '$.code'), json_extract(value, '$.name'), json_extract(value, '$.seats'), ?2
       FROM json_each(?3)`,
    )
      .bind(slug, Date.now(), JSON.stringify(guests))
      .run();
    return json<AddGuestsResponse>({ guests }, 201);
  },

  async 'DELETE /api/family/:slug/guests/:id'(context) {
    const { env, slug, id } = context;
    await requireFamily(context);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM replies WHERE slug = ? AND who = ?').bind(slug, id),
      env.DB.prepare('DELETE FROM guests WHERE slug = ? AND code = ?').bind(slug, id),
    ]);
    return json({ ok: true });
  },

  async 'DELETE /api/family/:slug/replies/:id'(context) {
    const { env, slug, id } = context;
    await requireFamily(context);
    await env.DB.prepare('DELETE FROM replies WHERE slug = ? AND who = ?').bind(slug, id).run();
    return json({ ok: true });
  },
};
