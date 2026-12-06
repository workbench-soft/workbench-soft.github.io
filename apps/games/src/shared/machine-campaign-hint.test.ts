import { describe, expect, it } from 'vitest';
import { campaignHintResponse, CAMPAIGN_HINT_PATH } from '../../worker/machine-campaign-hint.ts';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { CURATED_SOURCES } from './machine-curated-source.ts';

const request = (query: string, init?: RequestInit) =>
  new Request('https://games.example.test' + CAMPAIGN_HINT_PATH + query, init);

describe('Kinetic requested final hint API', () => {
  it('returns exactly the requested curated mission ID and its private final hint', async () => {
    for (const { level, metadata } of CURATED_SOURCES) {
      const missionId = authoredId(AUTHORED.findIndex((puzzle) => puzzle.level === level));
      const response = campaignHintResponse(request('?mission=' + missionId));
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ missionId, hint: metadata.hints[2] });
      expect(response.headers.get('Content-Type')).toContain('application/json');
      expect(response.headers.get('Cache-Control')).toBe('no-store');
    }
  });

  it.each([0, -1, -26, -27, -9999, 9007199254740991])('returns 404 for non-curated numeric ID %s', async (id) => {
    const response = campaignHintResponse(request('?mission=' + id));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'Mission not found' });
  });

  it.each([
    '',
    '?mission=',
    '?id=-2',
    '?mission=-2&mission=-3',
    '?mission=-2&all=true',
    '?mission=all',
    '?mission=NaN',
    '?mission=Infinity',
    '?mission=-2.5',
    '?mission=-2e1',
    '?mission=%20-2',
    '?mission=-02',
    '?mission=-0',
    '?mission=%2B2',
    '?mission=9007199254740992',
    '?mission=' + '9'.repeat(1000),
  ])('bounds and rejects invalid mission query %s', async (query) => {
    const response = campaignHintResponse(request(query));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Invalid mission ID' });
  });

  it.each(['POST', 'PUT', 'DELETE', 'HEAD'])('rejects %s without returning any hint', async (method) => {
    const response = campaignHintResponse(request('?mission=-2', { method }));
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('GET');
    expect(await response.json()).toEqual({ error: 'Expected GET' });
  });

  it('allows the public hint to be read by the native app without cookies', () => {
    const response = campaignHintResponse(request('?mission=-2', { headers: { Origin: 'capacitor://localhost' } }));
    expect(response.status).toBe(200);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(response.headers.has('Set-Cookie')).toBe(false);
  });
});
