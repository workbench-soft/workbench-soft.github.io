import { clearWorkshop, rememberWorkshop } from './phone-resume.ts';
import { privateRoom } from './room-address.ts';
import { rememberDraft } from './local-route.ts';

const KEY = 'kinetic-last-room-v1';

export const validRoom = (value: string | null): value is string =>
  !!value && (/^[a-f0-9]{24}$/.test(value) || privateRoom(value));

export function roomFor(url: URL, recent: string | null, create: () => string): string {
  const explicit = url.searchParams.get('room');
  if (url.searchParams.get('new') === '1') return create();
  if (validRoom(explicit)) return explicit;
  if (explicit === null && validRoom(recent)) return recent;
  return create();
}

export function readLastRoom(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function rememberRoom(room: string) {
  if (!validRoom(room)) return;
  rememberDraft();
  rememberWorkshop('room', room);
  try {
    localStorage.setItem(KEY, room);
  } catch {
    // The current URL remains a usable room link if browser storage is blocked.
  }
}

/** A deleted room must not be what Continue opens. */
export function forgetRoom(room: string) {
  try {
    clearWorkshop(room);
    if (localStorage.getItem(KEY) === room) {
      localStorage.removeItem(KEY);
    }
  } catch {
    // Without storage there is nothing to forget.
  }
}

export function newRoomId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('');
}
