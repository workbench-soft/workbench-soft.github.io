import type { Env } from './env';
import { fail } from './errors';
const split = (value = '') =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
export function requestOrigin(request: Request, env: Env) {
  const origin = request.headers.get('Origin');
  if (!origin || origin === 'null') fail(403, 'origin-denied');
  const allowed = split(env.PAINT_ALLOWED_ORIGINS).filter((value) => {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && value === url.origin;
    } catch {
      return false;
    }
  });
  const local = split(env.PAINT_LOCAL_ORIGINS).filter((value) => {
    try {
      const url = new URL(value);
      return (
        url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && value === url.origin
      );
    } catch {
      return false;
    }
  });
  if (![...allowed, ...local].includes(origin)) fail(403, 'origin-denied');
  return origin;
}
export function cors(response: Response, origin: string) {
  if (response.status === 101) return response;
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  headers.set(
    'Access-Control-Allow-Headers',
    'Authorization, Content-Type, X-Paint-Width, X-Paint-Height, X-Paint-Content-SHA256, X-Paint-Document-Version',
  );
  headers.set('Access-Control-Expose-Headers', 'X-Paint-Width, X-Paint-Height, X-Paint-Content-SHA256, ETag');
  headers.set('Vary', 'Origin');
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  return new Response(response.body, { status: response.status, headers });
}
