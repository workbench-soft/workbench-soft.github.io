import { describe, expect, it, vi } from 'vitest';
import { routeCommunity } from './machine-community-router.ts';
import { COMMUNITY_PATH, type CommunityEnv } from './machine-community-path.ts';

const origin = 'https://games.example.test';
const enabled: CommunityEnv = {
  PROFILE_API_ENABLED: '1',
  CUSTOM_PUBLICATION_ENABLED: '1',
  COMMUNITY_API_ENABLED: '1',
};

function request(action: string, site = origin, method = 'POST') {
  return new Request(origin + COMMUNITY_PATH + action, {
    method,
    headers: { Origin: site, 'Content-Type': 'application/json' },
    body: method === 'POST' ? '{}' : undefined,
  });
}

describe('Disabled community availability', () => {
  it.each(['PROFILE_API_ENABLED', 'CUSTOM_PUBLICATION_ENABLED', 'COMMUNITY_API_ENABLED'] as const)(
    'keeps storage and other actions closed when %s is disabled',
    async (gate) => {
      const env = { ...enabled, [gate]: '0' };
      const get = vi.fn<DurableObjectNamespace['get']>();
      const binding = {
        get,
        idFromName: vi.fn<DurableObjectNamespace['idFromName']>(),
      } as unknown as DurableObjectNamespace;
      const call = (req: Request) => routeCommunity(req, binding, env);
      const probe = await call(request('list'));
      expect(probe.status).toBe(200);
      expect(await probe.json()).toEqual({ disabled: true });
      expect(probe.headers.get('Cache-Control')).toBe('no-store');
      for (const action of ['read', 'submit', 'report', 'owner-list', 'review', 'decide', 'withdraw'])
        expect((await call(request(action))).status).toBe(404);
      expect((await call(request('list', 'https://foreign.test'))).status).toBe(404);
      expect((await call(request('list', origin, 'GET'))).status).toBe(404);
      expect(get).not.toHaveBeenCalled();
    },
  );
});
