import { describe, expect, it, vi } from 'vitest';
import { campaignHintResponse, CAMPAIGN_HINT_PATH } from '../../../worker/machine-campaign-hint.ts';
import { fetchCampaignHint } from '../../kinetic/campaign-hint-client.ts';
import { AUTHORED, authoredId } from '../machine-authored.ts';
import { LANGS } from '../langs.ts';
import { FINAL_HINTS_A } from './final-hints-a.ts';
import { WALLED_MISSIONS } from './missions.ts';
import { WALLED_TEXT } from './text.ts';

const ask = (query: string) =>
  campaignHintResponse(new Request('https://games.example.test' + CAMPAIGN_HINT_PATH + query));
const firstId = authoredId(AUTHORED.findIndex(({ level }) => level === WALLED_MISSIONS[0].level));

describe('W17 chapter 11 copy', () => {
  it('ships every line of every mission in all nine languages', () => {
    for (const text of WALLED_TEXT)
      for (const lang of LANGS) expect(text[lang].every((line) => line.trim().length > 1)).toBe(true);
    expect(WALLED_TEXT.map((text) => text.en[0])).toEqual(WALLED_MISSIONS.map(({ level }) => level.title));
  });

  it('serves the construction hint in the requested language', async () => {
    const response = ask('?mission=' + firstId + '&lang=ru');
    expect(await response.json()).toEqual({ missionId: firstId, hint: FINAL_HINTS_A[0][LANGS.indexOf('ru')] });
    expect(ask('?mission=' + firstId + '&lang=xx').status).toBe(400);
    expect(ask('?mission=' + firstId + '&lang=ru&x=1').status).toBe(400);
  });

  it('asks for the screen language only when it is not English', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ missionId: -3, hint: 'Final hint.' }));
    const signal = new AbortController().signal;
    await fetchCampaignHint(-3, signal, { protocol: 'https:' }, request, 'ko');
    expect(request).toHaveBeenLastCalledWith(CAMPAIGN_HINT_PATH + '?mission=-3&lang=ko', { signal, cache: 'no-store' });
  });
});
