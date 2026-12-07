import { decodeCampaign } from '../shared/machine-campaign-ledger.ts';
import { decodeVerifiedCredits, type VerifiedCredits } from '../shared/machine-verified-credit-ledger.ts';
import { roomEndpoint } from './room-address.ts';

type RoomCredits = VerifiedCredits & { sharedCompleted?: number[] };

export function decodePersonalCredit(value: unknown, actor: string): RoomCredits {
  if (!value || typeof value !== 'object') throw new Error('Invalid personal credit response');
  const data = value as { participantId: unknown; sharedCompleted?: unknown };
  if (data.participantId !== actor) {
    throw new Error('Invalid personal credit response');
  }
  try {
    const personal = decodeVerifiedCredits(value);
    if (data.sharedCompleted === undefined) return personal;
    const shared = decodeCampaign({ schemaVersion: 1, catalogVersion: 1, completed: data.sharedCompleted });
    return { ...personal, sharedCompleted: shared.completed };
  } catch {
    throw new Error('Invalid personal credit response');
  }
}

export async function fetchPersonalCredit(room: string, actor: string, request = fetch) {
  const response = await request(roomEndpoint(room) + '/credits', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('Personal credit unavailable');
  return decodePersonalCredit(await response.json(), actor);
}
