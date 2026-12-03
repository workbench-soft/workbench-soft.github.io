import { CAMPAIGN_LIMIT, isCampaignMission } from '../shared/machine-campaign-ledger.ts';
import { roomEndpoint } from './room-address.ts';

export function decodePersonalCredit(value: unknown, actor: string): number[] {
  if (!value || typeof value !== 'object') throw new Error('Invalid personal credit response');
  const data = value as { schemaVersion: unknown; catalogVersion: unknown; participantId: unknown; completed: unknown };
  if (
    data.schemaVersion !== 1 ||
    data.catalogVersion !== 1 ||
    data.participantId !== actor ||
    !Array.isArray(data.completed) ||
    data.completed.length > CAMPAIGN_LIMIT ||
    !data.completed.every(isCampaignMission) ||
    new Set(data.completed).size !== data.completed.length
  ) {
    throw new Error('Invalid personal credit response');
  }
  return [...data.completed];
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
