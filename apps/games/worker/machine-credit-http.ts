import { privateMember } from './machine-private-admission.ts';
import { creditKey, decodeCredit } from './machine-personal-credit.ts';
import type { RoomMembers } from './machine-room-members.ts';
import { CAMPAIGN_KEY } from './machine-room-campaign.ts';
import { decodeCampaign } from '../src/shared/machine-campaign-ledger.ts';
import type { RoomStorage } from './machine-room-storage.ts';

const headers = { 'Cache-Control': 'no-store' };

export async function personalCreditResponse(request: Request, members: RoomMembers, storage: RoomStorage) {
  if (request.method !== 'POST') return new Response('Expected POST', { status: 405, headers });
  const member = await privateMember(request, members);
  if (!member) return new Response('Membership not authorized', { status: 403, headers });
  // Never accept a participant ID from the client; use the authenticated capability.
  const key = creditKey(member.participantId);
  const stored = await storage.get([key, CAMPAIGN_KEY]);
  const ledger = decodeCredit(stored.get(key));
  const sharedCompleted = decodeCampaign(stored.get(CAMPAIGN_KEY)).completed;
  return Response.json(
    { ...ledger, catalogVersion: 1, participantId: member.participantId, sharedCompleted },
    { headers },
  );
}
