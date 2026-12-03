import { membershipOrigin } from './machine-member-cookie.ts';
import { newPrivateRoomId, privatePath, privateRoomName, privateRoomRoute, PRIVATE_CREATE } from './machine-private-path.ts';

export async function routePrivateRoom(request: Request, binding: DurableObjectNamespace): Promise<Response | undefined> {
  const url = new URL(request.url);
  if (url.pathname === PRIVATE_CREATE) {
    if (request.method !== 'POST' || !membershipOrigin(request)) return new Response('Forbidden', { status: 403 });
    const room = newPrivateRoomId();
    url.pathname = privatePath(room) + '/bootstrap';
    url.search = '';
    const stub = binding.get(binding.idFromName(privateRoomName(room)));
    return stub.fetch(new Request(url, request));
  }
  const route = privateRoomRoute(url.pathname);
  if (!route) return;
  if (!membershipOrigin(request)) return new Response('Forbidden', { status: 403 });
  if (!route.action && request.headers.get('Upgrade') !== 'websocket') {
    return new Response('Expected a WebSocket', { status: 426 });
  }
  if (route.action && request.method !== 'POST') return new Response('Expected POST', { status: 405 });
  return binding.get(binding.idFromName(privateRoomName(route.room))).fetch(request);
}
