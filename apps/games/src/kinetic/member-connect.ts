import { isParticipant, type Participant } from '../shared/machine-participant.ts';

export class MembershipError extends Error {
  constructor(
    message: string,
    readonly retryable = false,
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
  // Native webviews use a different origin and require a separate secure-storage flow.
  if (!supportsMembership(url)) return;
  const response = await request('/games/ws/machine/' + room + '/membership', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 403) throw new MembershipError('Room membership is not authorized.');
  if (response.status === 429) throw new MembershipError('Room membership limit reached.');
  if (!response.ok) throw new MembershipError('Room membership unavailable.', response.status >= 500);
  const member: unknown = await response.json().catch(() => undefined);
  if (!isParticipant(member)) throw new MembershipError('Invalid room membership response.');
  return { participantId: member.participantId, role: member.role };
}

export function sameMember(expected: Participant | undefined, received: unknown): boolean {
  if (!expected) return received === undefined;
  if (!isParticipant(received)) return false;
  return received.participantId === expected.participantId && received.role === expected.role;
}
