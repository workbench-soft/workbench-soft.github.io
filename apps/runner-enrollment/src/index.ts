import { hash, randomId } from './crypto.ts';
import { ready } from './health.ts';
import { fail, failure, json, secure } from './http.ts';
import { limit } from './limiter.ts';
import { machine } from './schema.ts';
import { ORIGIN, SESSION_MS, type Env, type Session } from './types.ts';
export { EnrollmentSession } from './session.ts';
export { EnrollmentLimiter } from './limiter.ts';
const identifier = /^[a-f0-9]{32}$/;
function session(env: Env, id: string) {
  return env.SESSIONS.get(env.SESSIONS.idFromName(id));
}
async function create(request: Request, env: Env) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== ORIGIN) fail(403, 'Start enrollment from the Workbench installer.');
  const input = await machine(request);
  await limit(env, `ip:${await hash(request.headers.get('CF-Connecting-IP') ?? 'unknown')}`, 12);
  if (!(await ready(env))) fail(503, 'Runner enrollment is not ready. Workbench Soft must activate the service first.');
  const id = randomId();
  const expiresAt = Date.now() + SESSION_MS;
  const value: Session = { ...input, id, expiresAt, stage: 'pending' };
  const response = await session(env, id).fetch('https://session.internal/initialize', {
    method: 'POST',
    body: JSON.stringify(value),
  });
  if (!response.ok) fail(503, 'Could not start enrollment. Try again.');
  return json(
    { id, authorizeUrl: `${ORIGIN}/authorize/${id}`, pollInterval: 3, expiresAt: new Date(expiresAt).toISOString() },
    201,
  );
}
async function route(request: Request, env: Env) {
  const url = new URL(request.url);
  if (url.pathname === '/health' && request.method === 'GET') {
    const response = json({ ready: await ready(env) });
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
    return response;
  }
  if (url.origin !== ORIGIN) fail(400, 'Use the official Workbench Soft enrollment address.');
  if (url.pathname === '/v1/enrollments' && request.method === 'POST') return create(request, env);
  const match = url.pathname.match(/^\/(?:v1\/enrollments|authorize)\/([a-f0-9]{32})(?:\/(?:complete|promote))?$/);
  if (match) return session(env, match[1]).fetch(request);
  if (url.pathname === '/oauth/callback' && request.method === 'GET') {
    const state = url.searchParams.get('state') ?? '';
    const id = state.split('.')[0];
    if (!identifier.test(id) || !/^[a-f0-9]{32}\.[A-Za-z0-9_-]{43}$/.test(state)) fail(400, 'Invalid sign-in state.');
    return session(env, id).fetch(request);
  }
  fail(404, 'Not found.');
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return secure(await route(request, env));
    } catch (error) {
      return secure(failure(error));
    }
  },
};
