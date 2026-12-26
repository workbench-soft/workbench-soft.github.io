import type { Participant } from './machine-member-capability.ts';
import { PrivateInvites } from './machine-private-invites.ts';
import { ListStorage } from './machine-list-storage-fixture.ts';
import { RoomMembers } from './machine-room-members.ts';

export const SITE = 'https://games.example.test';
export const PUBLIC_ROOM = '/games/ws/machine/' + 'a'.repeat(24);
export const PRIVATE_ROOM = '/games/ws/machine-private/' + 'a'.repeat(24);

type Options = { token?: string; origin?: string; method?: string; body?: object };

export function memberRequest(path: string, { token, origin = SITE, method = 'POST', body }: Options = {}) {
  const headers = { Origin: origin, ...(token === undefined ? {} : { Cookie: 'kinetic_member_v1=' + token }) };
  return new Request(SITE + path, { method, headers, ...(body ? { body: JSON.stringify(body) } : {}) });
}

/** A room registry on memory storage, and sockets of as many distinct people as asked. */
export function membership() {
  const storage = new ListStorage();
  const members = new RoomMembers(storage);
  return { storage, members, invites: new PrivateInvites(storage, members) };
}

const person = (index: number): Participant => ({
  participantId: '00000000-0000-4000-8000-' + String(index).padStart(12, '0'),
  role: 'editor',
});
const socket = (member: Participant) => ({ readyState: 1, deserializeAttachment: () => ({ member }) });

export function crowd(size: number) {
  const sockets = Array.from({ length: size }, (_, index) => socket(person(index + 1)));
  return { sockets: () => sockets };
}
