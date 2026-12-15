import { membershipOrigin } from './machine-member-cookie.ts';
import { fetchRoomBoundary } from './machine-room-unavailable.ts';
import * as paths from './machine-private-path.ts';

export async function routePrivateRoom(request: Request, binding: DurableObjectNamespace) {
  const url = new URL(request.url);
  const fork = url.pathname === paths.PRIVATE_CREATE.replace(/create$/, 'fork');
  if (url.pathname === paths.PRIVATE_CREATE || fork) {
    if (request.method !== 'POST' || !membershipOrigin(request)) return new Response('Forbidden', { status: 403 });
    const room = paths.newPrivateRoomId();
    url.pathname = paths.privatePath(room) + (fork ? '/bootstrap-fork' : '/bootstrap');
    url.search = '';
    const stub = binding.get(binding.idFromName(paths.privateRoomName(room)));
    return fetchRoomBoundary(() => stub.fetch(new Request(url, request)));
  }
  const route = paths.privateRoomRoute(url.pathname);
  if (!route) return;
  if (!membershipOrigin(request)) return new Response('Forbidden', { status: 403 });
  if (!route.action && request.headers.get('Upgrade') !== 'websocket') {
    return new Response('Expected a WebSocket', { status: 426 });
  }
  if (route.action && request.method !== 'POST') return new Response('Expected POST', { status: 405 });
  return fetchRoomBoundary(() => binding.get(binding.idFromName(paths.privateRoomName(route.room))).fetch(request));
}
