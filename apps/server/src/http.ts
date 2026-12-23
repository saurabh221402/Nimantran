import type { ErrorResponse } from '@nimantran/card-schema';
import { LIMITS } from '@nimantran/card-schema';

export const SECURITY_HEADERS = {
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: blob:",
  'media-src blob:',
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

/** An error whose message is safe to show to the person. */
export class Fail extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const json = <T>(data: T, status = 200): Response =>
  Response.json(data, { status, headers: { ...SECURITY_HEADERS, 'Cache-Control': 'no-store' } });
export const failure = (status: number, error: string): Response => json<ErrorResponse>({ error }, status);

export async function readBody(
  request: Request,
  max: number = LIMITS.stateBytes + 5_000,
): Promise<Record<string, unknown>> {
  if (Number(request.headers.get('content-length')) > max) throw new Fail(413, 'That is too large.');
  const raw = await request.text();
  if (raw.length > max) throw new Fail(413, 'That is too large.');
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    // Falls through to the check below.
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data))
    throw new Fail(400, 'That could not be read.');
  return data as Record<string, unknown>;
}

export async function limitRate(limiter: RateLimit | undefined, request: Request, scope = ''): Promise<void> {
  if (!limiter) return;
  const key = (request.headers.get('cf-connecting-ip') ?? 'local') + scope;
  if (!(await limiter.limit({ key })).success) throw new Fail(429, 'Too many tries. Please wait a minute.');
}

/** The site's one HTML page. The browser code reads the address and decides what to show. */
export async function page(assets: Fetcher, url: URL, status = 200): Promise<Response> {
  const html = await assets.fetch(new URL('/', url));
  return new Response(html.body, {
    status,
    headers: {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': CSP,
      'Cache-Control': 'no-store',
    },
  });
}
