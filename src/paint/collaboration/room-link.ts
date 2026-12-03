const roomPattern = /^[a-f0-9]{32}$/;

export function createRoomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function validateRoomId(room: string) {
  if (!roomPattern.test(room)) throw new TypeError('Invalid Paint room ID.');
  return room;
}

export function readRoomLink(url: URL) {
  const room = new URLSearchParams(url.hash.slice(1)).get('room');
  return room === null ? null : validateRoomId(room);
}

// The fragment keeps the room identifier out of initial HTTP requests and referrers.
export function createRoomLink(url: URL, room: string) {
  const link = new URL(url);
  link.hash = new URLSearchParams({ room: validateRoomId(room) }).toString();
  return link;
}

export function validateProviderUrl(value: string) {
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'wss:' && !(local && url.protocol === 'ws:'))
    throw new TypeError('Paint collaboration requires a secure WebSocket.');
  if (url.username || url.password || url.search || url.hash)
    throw new TypeError('Invalid Paint collaboration endpoint.');
  return url.href.replace(/\/$/, '');
}
