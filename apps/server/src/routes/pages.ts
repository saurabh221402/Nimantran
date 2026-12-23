import type { CardState } from '@nimantran/card-schema';
import { isPainted } from '@nimantran/card-schema';
import type { Routes } from '../context';
import { findCard } from '../context';
import { SECURITY_HEADERS, page } from '../http';
import { cleanText } from '../input';

const attribute = (value: string): string => value.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export const pageRoutes: Routes = {
  /** What guests open. The names and picture in the head are what WhatsApp shows with the link. */
  async 'GET /w/:slug'({ env, slug, url }) {
    const row = await findCard(env, slug);
    const card = row && (JSON.parse(row.state) as CardState);
    const title = card
      ? `${cleanText(card.firstName, 40)} & ${cleanText(card.secondName, 40)}`
      : 'Card not found';
    const scene = card && isPainted(card.scene) ? card.scene : 'gulmohar';
    const tags = Object.entries({
      'og:title': title,
      'og:description': 'You are invited. Tap to open the card.',
      'og:type': 'website',
      'og:image': `${url.origin}/art/${scene}-share.jpg`,
    }).map(([name, value]) => `<meta property="${name}" content="${attribute(value)}">`);
    return new HTMLRewriter()
      .on('title', { element: (element) => void element.setInnerContent(title) })
      .on('meta[name="description"]', { element: (element) => void element.remove() })
      .on('meta[property^="og:"], meta[name^="twitter:"]', { element: (element) => void element.remove() })
      .on('head', { element: (element) => void element.append(tags.join(''), { html: true }) })
      .transform(await page(env.ASSETS, url, card ? 200 : 404));
  },

  async 'GET /f/:slug'({ env, url }) {
    return page(env.ASSETS, url);
  },

  async 'GET /p/:slug/:id'({ env, slug, id }) {
    const row = await env.DB.prepare('SELECT body FROM photos WHERE slug = ? AND id = ?')
      .bind(slug, id)
      .first<{ body: number[] }>();
    if (!row) return new Response('Not found', { status: 404, headers: SECURITY_HEADERS });
    return new Response(new Uint8Array(row.body), {
      headers: {
        ...SECURITY_HEADERS,
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'private, max-age=604800',
      },
    });
  },
};
