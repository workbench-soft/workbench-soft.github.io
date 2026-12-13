import { DEFAULT_SITE } from '../shared/paths.ts';
import { campaignNotebookCopy } from './campaign-notebook-copy.ts';

export const CAMPAIGN_HINT_PATH = '/api/kinetic/campaign-hint';

export async function fetchCampaignHint(
  mission: number,
  signal: AbortSignal,
  current: Pick<Location, 'protocol'> = location,
  request: typeof fetch = fetch,
  lang = 'en',
): Promise<string> {
  const origin = current.protocol === 'capacitor:' || current.protocol === 'ionic:' ? DEFAULT_SITE : '';
  const response = await request(
    origin + CAMPAIGN_HINT_PATH + '?mission=' + mission + (lang === 'en' ? '' : '&lang=' + lang),
    { signal, cache: 'no-store' },
  );
  if (!response.ok) throw Error(campaignNotebookCopy().hintUnavailable);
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
    throw Error(campaignNotebookCopy().hintInvalid);
  return value.hint;
}
