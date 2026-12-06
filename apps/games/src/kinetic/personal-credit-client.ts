import { decodeCampaign } from '../shared/machine-campaign-ledger.ts';
import { roomEndpoint } from './room-address.ts';

export function decodePersonalCredit(value: unknown, actor: string) {
  if (!value || typeof value !== 'object') throw new Error('Invalid personal credit response');
  const data = value as { participantId: unknown };
  if (data.participantId !== actor) {
    throw new Error('Invalid personal credit response');
  }
  try {
    return decodeCampaign(value);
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
