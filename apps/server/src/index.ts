// The website's server: one private link per wedding, personal guest links and saved replies.
import type { Env, Routes } from './context';
import { Fail, failure } from './http';
import { cardRoutes } from './routes/cards';
import { familyRoutes } from './routes/family';
import { guestRoutes } from './routes/guest';
import { pageRoutes } from './routes/pages';

const routes: Routes = { ...cardRoutes, ...guestRoutes, ...familyRoutes, ...pageRoutes };
const table = Object.entries(routes).map(([key, run]) => {
  const [method = '', path = ''] = key.split(' ');
  return { method, run, pattern: new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>[a-z0-9-]{1,80})')}/?$`) };
});

async function answer(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (request.method !== 'GET' && origin && origin !== url.origin) throw new Fail(403, 'Not allowed.');
  for (const { method, pattern, run } of table) {
    const match = method === request.method && pattern.exec(url.pathname);
    if (match) return run({ env, request, url, slug: match.groups?.slug ?? '', id: match.groups?.id ?? '' });
  }
  throw new Fail(404, 'Not found.');
}

export default {
  async fetch(request, env) {
    try {
      return await answer(request, env);
    } catch (error) {
      if (error instanceof Fail) return failure(error.status, error.message);
      console.error(error);
      return failure(500, 'Something went wrong. Please try again.');
    }
  },
} satisfies ExportedHandler<Env>;
