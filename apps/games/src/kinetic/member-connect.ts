import { androidRooms, joinAndroidRoom } from './android-membership.ts';
import { isParticipant, type Participant } from '../shared/machine-participant.ts';
import { inviteFrom, privateRoom, roomEndpoint } from './room-address.ts';
import { offlineWorkshopCopy } from './offline-workshop-copy.ts';
import { serverText } from './server-text-copy.ts';
import { missionMenuCopy } from './mission-menu-copy.ts';

// Mirrors ROOM_FAILURE_HEADER in worker/machine-room-unavailable.ts.
const ROOM_FAILURE_HEADER = 'x-kinetic-room-failure';

export class MembershipError extends Error {
  constructor(
    message: string,
    readonly retryable = false,
    /** The daily Durable Objects write budget ran out; it resets at 00:00 UTC. */
    readonly busy = false,
    readonly denied = false,
  ) {
    super(message);
  }
}

export function supportsMembership(url: URL): boolean {
  if (url.protocol === 'https:') return true;
  return url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}

type Enrollment = Participant | undefined;

export async function enrollMember(room: string, url: URL, request: typeof fetch = fetch): Promise<Enrollment> {
  const android = androidRooms();
  if (!android && !supportsMembership(url)) {
    if (privateRoom(room)) throw new MembershipError(missionMenuCopy().secureBrowser);
    return;
  }
  const invite = inviteFrom(url, room);
  const response = android
    ? await joinAndroidRoom(room, invite)
    : await request(roomEndpoint(room) + '/membership', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
        ...(invite ? { body: JSON.stringify({ invite }) } : {}),
      });
  if (response.status === 403) throw new MembershipError(missionMenuCopy().notAuthorized, false, false, true);
  if (response.status === 410) {
    await import('./room-delete.ts').then(({ forgetDeletedRoom }) => forgetDeletedRoom(room)).catch(() => undefined);
    throw new MembershipError(missionMenuCopy().roomDeleted);
  }
  if (response.status === 429) {
    const reason = (await response.text().catch(() => '')).trim().slice(0, 160);
    throw new MembershipError(reason ? serverText(reason) : missionMenuCopy().limit);
  }
  if (response.status === 503 && response.headers.get(ROOM_FAILURE_HEADER) === 'quota')
    throw new MembershipError(offlineWorkshopCopy().busy, true, true);
  if (!response.ok) throw new MembershipError(missionMenuCopy().unavailable, response.status >= 500);
  const member: unknown = await response.json().catch(() => undefined);
  // A deploy or an edge error page can answer 200 with a body that is not a participant; retry it.
  if (!isParticipant(member)) throw new MembershipError('Invalid room membership response.', true);
  return { participantId: member.participantId, role: member.role };
}

export function sameMember(expected: Participant | undefined, received: unknown): boolean {
  if (!expected) return received === undefined;
  if (!isParticipant(received)) return false;
  return received.participantId === expected.participantId && received.role === expected.role;
}

/** The owner may change a member's role between connections; the participant must stay the same. */
export function sameParticipant(expected: Participant, received: Participant | undefined): boolean {
  return received?.participantId === expected.participantId;
}
