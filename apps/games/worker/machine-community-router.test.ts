import { describe, expect, it } from 'vitest';
import { routeCommunity } from './machine-community-router.ts';
import {
  COMMUNITY_OBJECT_NAME,
  COMMUNITY_ORIGIN,
  COMMUNITY_PATH,
  type CommunityEnv,
} from './machine-community-path.ts';
import { CommunityHttp } from './machine-community-http.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';
import { PROFILE_COOKIE } from './machine-profile-credential.ts';

const owner = 'a'.repeat(32);
const moderator = 'b'.repeat(32);
const token = 'c'.repeat(64);
const origin = 'https://games.example.test';
const env: CommunityEnv = {
  PROFILE_API_ENABLED: '1',
  CUSTOM_PUBLICATION_ENABLED: '1',
  COMMUNITY_API_ENABLED: '1',
  COMMUNITY_MODERATOR_PROFILE_ID: moderator,
};

function request(action: string, body: object, profileId?: string, site = origin) {
  return new Request(origin + COMMUNITY_PATH + action, {
    method: 'POST',
    headers: {
      Origin: site,
      'Content-Type': 'application/json',
      ...(profileId ? { Cookie: PROFILE_COOKIE + '=' + profileId + '.' + token } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe('Gated community router', () => {
  it('authenticates owners and moderators and forwards only verified snapshots', async () => {
    const publications = new CustomPublicationStore(new PublicationMemory());
    const saved = await publications.submit(publicationFixture());
    if (saved.kind !== 'stored') throw Error('Expected verified revision');
    const {
      revision,
      revision: { revisionId },
    } = saved;
    const catalog = new CommunityHttp(new PublicationMemory(), async () => 'active');
    const requests: Request[] = [];
    const binding = {
      idFromName: (name: string) => name,
      get: (name: string) => ({
        fetch: async (req: Request) => {
          if (name === COMMUNITY_OBJECT_NAME) {
            requests.push(req.clone());
            return catalog.respond(req, env);
          }
          if (new URL(req.url).pathname === '/authorize')
            return new Response(null, { status: name === owner || name === moderator ? 204 : 403 });
          return name === owner ? Response.json({ revision }) : new Response(null, { status: 404 });
        },
      }),
    } as unknown as DurableObjectNamespace;
    const submit = { expectedProfileId: owner, revisionId };
    const call = (action: string, body: object, profile?: string) =>
      routeCommunity(request(action, body, profile), binding, env);
    const disabled = { ...env, COMMUNITY_API_ENABLED: '0' };
    const probe = await routeCommunity(request('list', {}), binding, disabled);
    expect(probe.status).toBe(200);
    expect(await probe.json()).toEqual({ disabled: true });
    expect(probe.headers.get('Cache-Control')).toBe('no-store');
    expect((await routeCommunity(request('read', {}), binding, disabled)).status).toBe(404);
    expect((await routeCommunity(request('list', {}, undefined, 'https://foreign.test'), binding, disabled)).status).toBe(
      404,
    );
    expect((await routeCommunity(request('list', {}, undefined, 'https://foreign.test'), binding, env)).status).toBe(
      403,
    );
    expect((await call('submit', submit)).status).toBe(403);
    expect((await call('submit', { ...submit, revision }, owner)).status).toBe(400);
    expect((await call('review', { expectedProfileId: owner }, owner)).status).toBe(403);
    expect((await call('submit', { ...submit, expectedProfileId: moderator }, owner)).status).toBe(409);
    expect(requests).toHaveLength(0);
    const submitted = await call('submit', submit, owner);
    expect(submitted.status).toBe(201);
    const value = (await submitted.json()) as { listingId: string; state: string };
    expect(value.state).toBe('pending');
    expect(requests[0].headers.get('Cookie')).toBeNull();
    expect(requests[0].headers.get('Authorization')).toBeNull();
    expect(requests[0].url).toBe(COMMUNITY_ORIGIN + '/submit');
    expect(await (await call('list', {})).json()).toEqual({ listings: [] });
    const inspect = { expectedProfileId: moderator, listingId: value.listingId };
    expect((await call('review-read', { ...inspect, expectedProfileId: owner }, owner)).status).toBe(403);
    const reviewed = await call('review-read', inspect, moderator);
    expect(await reviewed.json()).toMatchObject({ revision, review: { state: 'pending', reasons: [] } });
    const decision = { ...inspect, decision: 'approved', expectedReports: 0, expectedState: 'pending' };
    expect((await call('decide', { ...decision, expectedState: 'flagged' }, moderator)).status).toBe(409);
    expect((await call('decide', decision, moderator)).status).toBe(200);
    expect(await (await call('read', { listingId: value.listingId })).json()).toEqual({ revision });
    expect((await call('decide', decision, moderator)).status).toBe(409);
    expect((await call('review-read', inspect, moderator)).status).toBe(404);
    expect(
      (await call('report', { expectedProfileId: owner, listingId: value.listingId, reason: 'other' }, owner)).status,
    ).toBe(200);
    expect((await call('decide', decision, moderator)).status).toBe(409);
    expect((await call('read', { listingId: value.listingId })).status).toBe(404);
  });
});
