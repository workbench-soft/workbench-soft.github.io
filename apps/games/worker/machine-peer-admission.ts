import type { Participant } from '../src/shared/machine-participant.ts';
import { PARTICIPANT_LIMIT } from './machine-member-capability.ts';
export { PARTICIPANT_LIMIT };
import { SERVER_TEXT } from './machine-run-notices.ts';

export type AdmissionSocket = {
  readyState: number;
  deserializeAttachment(): unknown;
};
export type AdmissionPeers = { sockets(): readonly AdmissionSocket[] };
export type Attachment = { member?: Participant; revoked?: boolean };

export const ROOM_SOCKET_LIMIT = 12;
export const MEMBER_SOCKET_LIMIT = 2;
export type AdmissionLimit = 'participant-limit' | 'socket-limit' | 'member-socket-limit';

export function peerAdmission(sockets: readonly AdmissionSocket[], member?: Participant): AdmissionLimit | undefined {
  const participants = new Set<string>();
  let anonymous = 0;
  let active = 0;
  let ownSockets = 0;
  for (const socket of sockets) {
    if (socket.readyState !== 1) continue;
    const peer = socket.deserializeAttachment() as Attachment | null;
    if (!peer || peer.revoked) continue;
    active++;
    if (!peer.member) {
      anonymous++;
      continue;
    }
    participants.add(peer.member.participantId);
    if (member?.participantId === peer.member.participantId) ownSockets++;
  }
  if (member && ownSockets >= MEMBER_SOCKET_LIMIT) return 'member-socket-limit';
  const known = !!member && participants.has(member.participantId);
  if (!known && participants.size + anonymous >= PARTICIPANT_LIMIT) return 'participant-limit';
  if (active >= ROOM_SOCKET_LIMIT) return 'socket-limit';
}

export function peerAdmissionResponse(limit: AdmissionLimit | undefined): Response | undefined {
  if (!limit) return;
  const messages: Record<AdmissionLimit, string> = {
    'participant-limit': SERVER_TEXT.participantLimit,
    'socket-limit': SERVER_TEXT.socketLimit,
    'member-socket-limit': SERVER_TEXT.memberSocketLimit,
  };
  return new Response(messages[limit], {
    status: 429,
    headers: { 'Cache-Control': 'no-store', 'Retry-After': '5' },
  });
}
