import { afterEach, describe, expect, it, vi } from 'vitest';
import { verifyCommunityBoundary } from './kinetic-community-live.ts';
import { communitySummary } from '../src/shared/machine-community-summary.ts';
import { customAttemptFixture } from '../src/kinetic/custom-attempt-fixture.ts';
import { digest } from '../src/shared/machine-mission-rule-digest.ts';

const origin = new URL('https://games.example.test');
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const json = (value: unknown, status = 200, extra = {}) =>
  Response.json(value, { status, headers: { ...headers, ...extra } });
const closed = () => json({ error: 'Not found' }, 404);
const denied = () => json({ error: 'Profile access denied' }, 403);
const stub = (...responses: Response[]) => {
  const fetcher = vi.fn<typeof fetch>();
  for (const response of responses) fetcher.mockResolvedValueOnce(response);
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
};
const paths = (fetcher: ReturnType<typeof stub>) =>
  fetcher.mock.calls.map(([url]) => new URL(String(url)).pathname.replace('/games/profile/kinetic/', ''));
const summary = async () => {
  const challenge = customAttemptFixture();
  return communitySummary('a'.repeat(64), await digest(challenge), challenge);
};
afterEach(() => vi.unstubAllGlobals());

describe('Live community rollout boundary', () => {
  it('confirms the disabled marker and unchanged moderator readiness', async () => {
    const fetcher = stub(json({ disabled: true }), closed());
    expect(await verifyCommunityBoundary(origin, 'disabled')).toEqual({ listings: 0 });
    expect(paths(fetcher)).toEqual(['community-list', 'community-moderator-ready']);
    for (const [, init] of fetcher.mock.calls) {
      expect(init?.credentials).toBe('omit');
      expect(new Headers(init?.headers).get('Cookie')).toBeNull();
      expect(init?.body).toBe('{}');
      expect(init?.signal).toBeInstanceOf(AbortSignal);
    }
  });

  it('rejects a catalog served while disabled', async () => {
    stub(json({ listings: [] }));
    await expect(verifyCommunityBoundary(origin, 'disabled')).rejects.toThrow('strictly deep-equal');
  });

  it('reads the bounded catalog and confirms anonymous moderation is denied', async () => {
    const fetcher = stub(json({ listings: [await summary()] }), denied(), denied(), denied(), closed());
    expect(await verifyCommunityBoundary(origin, 'enabled')).toEqual({ listings: 1 });
    expect(paths(fetcher)).toEqual([
      'community-list',
      'community-review',
      'community-decide',
      'community-submit',
      'community-moderator-ready',
    ]);
  });

  it('rejects the disabled marker, private fields and oversized catalogs once enabled', async () => {
    stub(json({ disabled: true }));
    await expect(verifyCommunityBoundary(origin, 'enabled')).rejects.toThrow('Invalid community catalog');
    stub(json({ listings: [{ ...(await summary()), ownerId: 'b'.repeat(32) }] }));
    await expect(verifyCommunityBoundary(origin, 'enabled')).rejects.toThrow('Invalid community mission summary');
    stub(json({ listings: Array.from({ length: 65 }, () => ({})) }));
    await expect(verifyCommunityBoundary(origin, 'enabled')).rejects.toThrow('Invalid community catalog');
  });

  it('rejects open moderation, open readiness, ingress denials and issued cookies', async () => {
    stub(json({ listings: [] }), json({ listings: [] }));
    await expect(verifyCommunityBoundary(origin, 'enabled')).rejects.toThrow('community-review');
    stub(json({ listings: [] }), denied(), denied(), denied(), json({ ready: true }));
    await expect(verifyCommunityBoundary(origin, 'enabled')).rejects.toThrow('community-moderator-ready');
    stub(json({ listings: [] }), new Response('Profile request unavailable.', { status: 403, headers }));
    await expect(verifyCommunityBoundary(origin, 'enabled')).rejects.toThrow(SyntaxError);
    stub(json({ listings: [] }, 200, { 'Set-Cookie': 'a=b' }));
    await expect(verifyCommunityBoundary(origin, 'enabled')).rejects.toThrow('does not issue credentials');
  });
});
