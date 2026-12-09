import { hash, jsonBody, roomPattern } from './bytes';
import type { Env } from './env';
import { cors, requestOrigin } from './origin';
import { errorResponse, fail } from './errors';
import { limits } from '../src/protocol';
export { PaintRoom } from './room';

export default {
  async fetch(request: Request, env: Env) {
    let origin: string | undefined;
    try {
      const url = new URL(request.url);
      if (url.pathname === '/health' && request.method === 'GET')
        return Response.json(
          { v: 1, service: 'paint', release: env.PAINT_RELEASE ?? 'development' },
          { headers: { 'Cache-Control': 'no-store' } },
        );
      origin = requestOrigin(request, env);
      if (url.search || url.hash) fail(400, 'query-not-supported');
      if (request.method === 'OPTIONS') return cors(new Response(null, { status: 204 }), origin);
      const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
      const limiter = env.PAINT_ROOMS.get(env.PAINT_ROOMS.idFromName('limit:' + (await hash(ip))));
      const ingress = await limiter.fetch(new Request('https://paint-internal/ingress-limit', { method: 'POST' }));
      if (!ingress.ok) return cors(ingress, origin);
      let room: string;
      if (url.pathname === '/v1/rooms' && request.method === 'POST') {
        const body = await jsonBody(request);
        if (typeof body.room !== 'string' || !roomPattern.test(body.room)) fail(400, 'invalid-room');
        room = body.room;
        const admitted = await limiter.fetch(
          new Request('https://paint-internal/reservation-limit', { method: 'POST' }),
        );
        if (!admitted.ok) return cors(admitted, origin);
        const headers = new Headers(request.headers);
        headers.delete('Content-Length');
        request = new Request(request, { method: 'POST', headers, body: JSON.stringify(body) });
      } else {
        const match = /^\/v1\/rooms\/([a-f0-9]{32})(?:\/.*)?$/.exec(url.pathname);
        if (!match) fail(404, 'not-found');
        room = match[1];
        // Read bounded JSON before entering the room's serialized mutation queue.
        // An unauthenticated slow join must not stall existing members or revocation.
        const action = url.pathname.slice(('/v1/rooms/' + room).length);
        const readsJson =
          (request.method === 'POST' &&
            [
              '/join',
              '/initialize',
              '/commits',
              '/checkpoint',
              '/invites',
              '/generations',
              '/generations/outcome',
            ].includes(action)) ||
          (request.method === 'PATCH' && action.startsWith('/members/')) ||
          (request.method === 'DELETE' && (!action || action.startsWith('/generations/')));
        if (readsJson) {
          const maximum =
            url.pathname.endsWith('/initialize') ||
            (['/generations', '/generations/outcome'].includes(action) && request.method === 'POST')
              ? Math.ceil(limits.documentBytes / 3) * 4 + 1024
              : url.pathname.endsWith('/commits')
                ? Math.ceil(limits.updateBytes / 3) * 4 + 1024
                : 4096;
          const body = await jsonBody(request, maximum);
          const headers = new Headers(request.headers);
          headers.delete('Content-Length');
          request = new Request(request, { method: request.method, headers, body: JSON.stringify(body) });
        }
      }
      const stub = env.PAINT_ROOMS.get(env.PAINT_ROOMS.idFromName('room:v1:' + room));
      return cors(await stub.fetch(request), origin);
    } catch (error) {
      const response = errorResponse(error);
      return origin ? cors(response, origin) : response;
    }
  },
} satisfies ExportedHandler<Env>;
