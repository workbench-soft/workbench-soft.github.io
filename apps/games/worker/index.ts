import { BASE } from '../src/shared/paths.ts';
import { CODE_RE } from '../src/shared/protocol.ts';
import { sameSite } from './origin.ts';
import { fetchRoomBoundary } from './machine-room-unavailable.ts';
import { routePrivateRoom } from './machine-private-router.ts';
import { CAMPAIGN_HINT_PATH, campaignHintResponse } from './machine-campaign-hint.ts';
import { CLIENT_EVENT_PATH } from '../src/shared/kinetic-client-event.ts';
import { clientEventResponse } from './kinetic-client-events.ts';
import { admitRoomCreation, type RoomIngressEnv } from './machine-room-ingress.ts';

export { RoomObject } from './room-object.ts';
export { MachineRoom } from './machine-room.ts';

const ROOM_PATH = new RegExp(`^${BASE}/(ws|r)/([A-Za-z0-9]+)/?$`);

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === CAMPAIGN_HINT_PATH) return campaignHintResponse(request);
    if (url.pathname === CLIENT_EVENT_PATH) return clientEventResponse(request);
    // The domain has no other site yet, so its root leads to the games.
    if (url.pathname === '/') return Response.redirect(`${url.origin}${BASE}/`, 302);

    if (url.pathname.startsWith('/games/ws/machine-private/')) {
      const limited = await admitRoomCreation(request, env as Env & RoomIngressEnv);
      if (limited) return limited;
      const binding = (env as Env & { MACHINES: DurableObjectNamespace }).MACHINES;
      return (await routePrivateRoom(request, binding)) ?? new Response('Not found', { status: 404 });
    }

    const machine = url.pathname.match(/^\/games\/ws\/machine\/([a-f0-9]{24})(\/membership|\/credits|\/)?$/);
    if (machine) {
      const http = ['/membership', '/credits'].includes(machine[2]);
      if (!http && request.headers.get('Upgrade') !== 'websocket') {
        return new Response('Expected a WebSocket', { status: 426 });
      }
      if (!sameSite(request, url)) return new Response('Forbidden', { status: 403 });
      const binding = (env as Env & { MACHINES: DurableObjectNamespace }).MACHINES;
      return fetchRoomBoundary(() => binding.get(binding.idFromName(machine[1])).fetch(request));
    }

    const [, kind, raw] = url.pathname.match(ROOM_PATH) ?? [];
    const code = raw?.toUpperCase();

    if (kind === 'ws' && code && CODE_RE.test(code)) {
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      if (!sameSite(request, url)) return new Response('Forbidden', { status: 403 });
      const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
      return stub.fetch(new Request(`https://room/${code}`, request));
    }

    if (kind === 'r' && code && CODE_RE.test(code)) {
      if (raw !== code || url.pathname.endsWith('/'))
        return Response.redirect(`${url.origin}${BASE}/r/${code}${url.search}`, 301);
      const page = await env.ASSETS.fetch(new Request(new URL(`${BASE}/room/`, url), request));
      return new Response(page.body, page);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
