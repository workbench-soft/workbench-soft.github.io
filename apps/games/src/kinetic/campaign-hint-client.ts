import { DEFAULT_SITE } from '../shared/paths.ts';

export const CAMPAIGN_HINT_PATH = '/api/kinetic/campaign-hint';

export async function fetchCampaignHint(
  mission: number,
  signal: AbortSignal,
  current: Pick<Location, 'protocol'> = location,
  request: typeof fetch = fetch,
): Promise<string> {
  const origin = current.protocol === 'capacitor:' || current.protocol === 'ionic:' ? DEFAULT_SITE : '';
  const response = await request(origin + CAMPAIGN_HINT_PATH + '?mission=' + mission, { signal, cache: 'no-store' });
  if (!response.ok) throw Error('Construction hint unavailable.');
  const value: unknown = await response.json();
  if (
    !value ||
    typeof value !== 'object' ||
    !('missionId' in value) ||
    value.missionId !== mission ||
    !('hint' in value) ||
    typeof value.hint !== 'string' ||
    !value.hint.trim() ||
    value.hint.length > 8000
  )
    throw Error('Invalid construction hint response.');
  return value.hint;
}
