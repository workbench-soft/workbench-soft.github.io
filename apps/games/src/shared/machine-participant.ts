export type RoomRole = 'owner' | 'editor' | 'viewer';
export type Participant = { participantId: string; role: RoomRole };

export function isParticipant(value: unknown): value is Participant {
  if (!value || typeof value !== 'object') return false;
  const member = value as Participant;
  return (
    typeof member.participantId === 'string' &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(member.participantId) &&
    (member.role === 'owner' || member.role === 'editor' || member.role === 'viewer')
  );
}
