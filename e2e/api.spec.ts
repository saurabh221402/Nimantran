import type { FamilyResponse, GuestCardResponse } from '@nimantran/card-schema';
import { expect, makeCard, test, visitor } from './helpers';

const jpeg = (size: number) => {
  const photo = Buffer.alloc(size);
  photo.set([0xff, 0xd8, 0xff]);
  return photo;
};
const shared = 'abcdefghijklmnopqrstuvwx';

/** A card with the requests its family and guests can make. */
async function setup(request: Parameters<typeof makeCard>[0], changes?: object) {
  const { slug, token } = await makeCard(request, changes);
  const family = `/api/family/${slug}`;
  const card = `/api/cards/${slug}`;
  const headers = { ...visitor(), Authorization: `Bearer ${token}` };
  return {
    slug,
    family,
    card,
    headers,
    load: async () => (await (await request.get(family, { headers })).json()) as FamilyResponse,
    open: async (code = '') => (await (await request.get(`${card}?g=${code}`)).json()) as GuestCardResponse,
    addGuests: async (guests: object[]) => {
      const answer = await request.post(`${family}/guests`, { headers, data: { guests } });
      return ((await answer.json()) as { guests: { code: string; name: string; seats: number }[] }).guests;
    },
    reply: (data: object) => request.post(`${card}/reply`, { headers: visitor(), data }),
  };
}

test('only the maker key can make a card', async ({ request }) => {
  const answer = await request.post('/api/cards', { headers: visitor(), data: { key: 'wrong', state: {} } });
  expect(answer.status()).toBe(403);
  await makeCard(request);
});

test('the family page needs the right token from our own site', async ({ request }) => {
  const { family, headers } = await setup(request);
  expect((await request.get(family)).status()).toBe(403);
  expect((await request.get(family, { headers: { Authorization: 'Bearer x' } })).status()).toBe(403);
  expect((await request.get(family, { headers })).status()).toBe(200);
  const foreign = await request.put(family, {
    headers: { ...headers, Origin: 'https://evil.example' },
    data: { state: {} },
  });
  expect(foreign.status()).toBe(403);
});

test('one family cannot use its token on another card', async ({ request }) => {
  const [first, second] = [await setup(request), await setup(request)];
  expect((await request.get(second.family, { headers: first.headers })).status()).toBe(403);
});

test('a personal link greets the guest and limits seats', async ({ request }) => {
  const { addGuests, open, reply } = await setup(request);
  const [sharma, other] = await addGuests([
    { name: 'Sharma', seats: 4 },
    { name: '=cmd()', seats: 999 },
    { name: '' },
  ]);
  expect(other!.seats).toBe(50);
  const seen = await open(sharma!.code);
  expect(seen).toMatchObject({ guest: { name: 'Sharma', seats: 4 }, reply: null });
  expect(JSON.stringify(seen)).not.toContain('token');
  expect(seen).not.toHaveProperty('guests');
  expect(await (await reply({ g: sharma!.code, coming: true, people: 40 })).json()).toMatchObject({
    people: 4,
  });
  expect((await reply({ g: 'zzz', coming: true })).status()).toBe(404);
});

test('a guest changes one reply instead of adding another', async ({ request }) => {
  const { load, reply } = await setup(request);
  expect((await reply({ me: shared, coming: true, people: 2 })).status()).toBe(400);
  expect((await reply({ me: shared, name: 'Riya', coming: 'yes' })).status()).toBe(400);
  expect((await reply({ me: shared, name: 'Riya', coming: true, people: 2 })).status()).toBe(200);
  expect((await reply({ me: shared, name: 'Riya S', coming: true, people: 3 })).status()).toBe(200);
  const { replies } = await load();
  expect(replies).toHaveLength(1);
  expect(replies[0]).toMatchObject({ name: 'Riya S', people: 3 });
});

test('photos are checked, stored and removed', async ({ request }) => {
  const { family, headers, slug, open } = await setup(request);
  const send = (data: Buffer) => request.post(`${family}/photos`, { headers, data });
  expect((await send(Buffer.from([1, 2, 3, 4]))).status()).toBe(415);
  expect((await send(jpeg(1_600_000))).status()).toBe(413);
  const { id } = (await (await send(jpeg(300_000))).json()) as { id: string };
  await request.put(family, { headers, data: { state: {}, photos: [id, 'made-up'] } });
  expect((await open()).photos).toEqual([id]);
  const photo = await request.get(`/p/${slug}/${id}`);
  expect(photo.headers()['content-type']).toBe('image/jpeg');
  expect(await photo.body()).toHaveLength(300_000);
  await request.put(family, { headers, data: { state: {}, photos: [] } });
  expect((await request.get(`/p/${slug}/${id}`)).status()).toBe(404);
});

test('a card that is too large is refused', async ({ request }) => {
  const { family, headers } = await setup(request);
  expect((await request.put(family, { headers, data: { state: { a: 'x'.repeat(70_000) } } })).status()).toBe(
    413,
  );
});

test('the guest page is private, safe and has a share picture', async ({ request }) => {
  const { slug } = await setup(request, { firstName: 'Aarav"><script>x', scene: 'kamal' });
  const page = await request.get(`/w/${slug}`);
  const html = await page.text();
  expect(html).toContain('og:title');
  expect(html).toContain('kamal-share.jpg');
  // The home page has its own preview tags. A guest page must not carry both.
  expect(html.match(/property="og:title"/g)).toHaveLength(1);
  expect(html).not.toContain('workers.dev');
  expect(html).not.toContain('<script>x');
  expect(page.headers()['x-robots-tag']).toContain('noindex');
  expect(page.headers()['content-security-policy']).toBeTruthy();
  expect((await request.get('/art/kamal-share.jpg')).status()).toBe(200);
  expect((await request.get('/w/nope')).status()).toBe(404);
});

test('the home page has a share picture too', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toMatch(/property="og:image" content="https:\/\/[^"]+\.jpg"/);
});

test('a flood of replies is stopped', async ({ request }) => {
  const { card } = await setup(request);
  const headers = visitor();
  const answers = await Promise.all(
    Array.from({ length: 30 }, () =>
      request.post(`${card}/reply`, { headers, data: { me: shared, name: 'x', coming: true } }),
    ),
  );
  expect(answers.some((answer) => answer.status() === 429)).toBe(true);
});

test('removing a guest and deleting the card leave nothing behind', async ({ request }) => {
  const { addGuests, card, family, headers, load, open, reply } = await setup(request);
  const [guest] = await addGuests([{ name: 'Sharma' }]);
  await reply({ g: guest!.code, coming: true });
  await request.delete(`${family}/guests/${guest!.code}`, { headers });
  expect((await open(guest!.code)).guest).toBeNull();
  expect(await load()).toMatchObject({ guests: [], replies: [] });
  expect((await request.delete(family, { headers })).status()).toBe(200);
  expect((await request.get(card)).status()).toBe(404);
});
