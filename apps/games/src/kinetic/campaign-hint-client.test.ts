import { describe, expect, it, vi } from 'vitest';
import { CAMPAIGN_HINT_PATH, fetchCampaignHint } from './campaign-hint-client.ts';
import { DEFAULT_SITE } from '../shared/paths.ts';

const signal = new AbortController().signal;
const current = { protocol: 'https:' };
describe('Construction hint request', () => {
  it('requests only the selected mission and uses the public site from native origins', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ missionId: -3, hint: 'Final hint.' }));
    expect(await fetchCampaignHint(-3, signal, current, request)).toBe('Final hint.');
    expect(request).toHaveBeenLastCalledWith(CAMPAIGN_HINT_PATH + '?mission=-3', { signal, cache: 'no-store' });
    for (const protocol of ['capacitor:', 'ionic:']) {
      request.mockResolvedValueOnce(Response.json({ missionId: -3, hint: 'Final hint.' }));
      await fetchCampaignHint(-3, signal, { protocol }, request);
      expect(request).toHaveBeenLastCalledWith(DEFAULT_SITE + CAMPAIGN_HINT_PATH + '?mission=-3', {
        signal,
        cache: 'no-store',
      });
    }
  });

  it('rejects mismatched missions, invalid text and server failures', async () => {
    for (const value of [null, {}, { missionId: -4, hint: 'Other mission' }, { missionId: -3, hint: ' ' }]) {
      const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json(value));
      await expect(fetchCampaignHint(-3, signal, current, request)).rejects.toThrow('Invalid');
    }
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 404 }));
    await expect(fetchCampaignHint(-3, signal, current, request)).rejects.toThrow('unavailable');
  });
});
