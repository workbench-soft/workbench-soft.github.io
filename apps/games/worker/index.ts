import { BASE } from '../src/shared/paths.ts';
import { CODE_RE } from '../src/shared/protocol.ts';
import { sameSite } from './origin.ts';
import { fetchRoomBoundary } from './machine-room-unavailable.ts';
import { routePrivateRoom } from './machine-private-router.ts';
import { CAMPAIGN_HINT_PATH, campaignHintResponse } from './machine-campaign-hint.ts';
import { CLIENT_EVENT_PATH } from '../src/shared/kinetic-client-event.ts';
import { clientEventResponse } from './kinetic-client-events.ts';
import { PROFILE_PATH } from './machine-profile-credential.ts';
import { profileErasureEnabled } from './machine-profile-erasure-http.ts';
import { disabledProfileResponse, routeProfile } from './machine-profile-router.ts';
import { customOwnerAction, customOwnerEnabled } from './machine-custom-owner-path.ts';
import { routeCustomOwner } from './machine-custom-owner-router.ts';
import { CUSTOM_SHARE_PATH } from './machine-custom-share-code.ts';
import { routeCustomShare } from './machine-custom-share-http.ts';
import { communityAction, MODERATOR_READY_PATH } from './machine-community-path.ts';
import { moderatorReadiness } from './machine-community-moderator-ready.ts';
import { routeCommunity } from './machine-community-router.ts';
import { admitProfileIngress, type ProfileIngressEnv } from './machine-profile-ingress.ts';
import { admitRoomCreation } from './machine-room-ingress.ts';
import { bearerWorker } from './machine-profile-bearer.ts';

export { RoomObject } from './room-object.ts';
export { MachineRoom } from './machine-room.ts';
export { MachineProfile } from './machine-profile-object.ts';

const ROOM_PATH = new RegExp(`^${BASE}/(ws|r)/([A-Za-z0-9]+)/?$`);

const worker = {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === CAMPAIGN_HINT_PATH) return campaignHintResponse(request);
    if (url.pathname === CLIENT_EVENT_PATH) return clientEventResponse(request);
    const profileEnv = env as Env & ProfileIngressEnv & { PROFILES: DurableObjectNamespace };
    const denied = await admitProfileIngress(request, profileEnv);
    if (denied) return denied;
    if (url.pathname === MODERATOR_READY_PATH) return moderatorReadiness(request, profileEnv.PROFILES, profileEnv);
    if (communityAction(url.pathname)) return routeCommunity(request, profileEnv.PROFILES, profileEnv);
    if (url.pathname === CUSTOM_SHARE_PATH)
      return routeCustomShare(request, profileEnv.PROFILES, customOwnerEnabled(profileEnv));
    if (customOwnerAction(url.pathname))
      return routeCustomOwner(request, profileEnv.PROFILES, customOwnerEnabled(profileEnv));
    if (
      profileEnv.PROFILE_API_ENABLED !== '1' &&
      (url.pathname.startsWith(PROFILE_PATH + '/') ||
        (url.pathname.startsWith('/games/ws/machine') && /\/profile-(?:link|unlink)$/.test(url.pathname)))
    )
      return disabledProfileResponse(request);
    if (url.pathname.startsWith(PROFILE_PATH + '/'))
      return routeProfile(
        request,
        profileEnv.PROFILES,
        profileEnv.PROFILE_CREATION_ADMISSION_SECRET,
        profileErasureEnabled(profileEnv),
      );
    // The domain has no other site yet, so its root leads to the games.
    if (url.pathname === '/') return Response.redirect(`${url.origin}${BASE}/`, 302);

    if (url.pathname.startsWith('/games/ws/machine-private/')) {
      const limited = await admitRoomCreation(request, profileEnv);
      if (limited) return limited;
      const binding = (env as Env & { MACHINES: DurableObjectNamespace }).MACHINES;
      return (await routePrivateRoom(request, binding)) ?? new Response('Not found', { status: 404 });
    }

    const machine = url.pathname.match(
      /^\/games\/ws\/machine\/([a-f0-9]{24})(\/membership|\/credits|\/profile-link|\/profile-unlink|\/)?$/,
    );
    if (machine) {
      const http = ['/membership', '/credits', '/profile-link', '/profile-unlink'].includes(machine[2]);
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
export default bearerWorker(worker) satisfies ExportedHandler<Env>;
