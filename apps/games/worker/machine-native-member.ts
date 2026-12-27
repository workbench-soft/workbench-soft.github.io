const ANDROID = 'https://localhost';
const ROOM = /^\/games\/ws\/machine(?:-private)?\/[a-f0-9]{24}$/;
const BEARER = /^Bearer ([a-f0-9]{64})$/;
const SOCKET = /^kinetic\.v1, *member\.([a-f0-9]{64})$/;

export function nativeMember(request: Request): { token?: string } | undefined {
  const { headers, method } = request;
  const url = new URL(request.url);
  if (headers.get('Origin') !== ANDROID || url.origin === ANDROID || url.protocol !== 'https:') return;
  if (headers.has('Cookie')) return;
  if (method === 'GET' && ROOM.test(url.pathname) && headers.get('Upgrade') === 'websocket') {
    if (headers.has('Authorization')) return;
    const token = SOCKET.exec(headers.get('Sec-WebSocket-Protocol') ?? '')?.[1];
    return token ? { token } : undefined;
  }
  if (method !== 'POST' || headers.has('Upgrade') || headers.get('X-Kinetic-App') !== 'android') return;
  if (!url.pathname.endsWith('/membership') || !ROOM.test(url.pathname.slice(0, -'/membership'.length))) return;
  if (!headers.has('Authorization')) return {};
  const token = BEARER.exec(headers.get('Authorization') ?? '')?.[1];
  return token ? { token } : undefined;
}
