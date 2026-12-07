import { describe, expect, it } from 'vitest';
import { CommunityHttp } from './machine-community-http.ts';
import { COMMUNITY_ORIGIN, COMMUNITY_PATH, communityAction } from './machine-community-path.ts';
import { COMMUNITY_ERASE_PATH, type CommunityProfileGuard } from './machine-community-profile-guard.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';

const id = 'a'.repeat(32);
const disabled = { PROFILE_API_ENABLED: '0', CUSTOM_PUBLICATION_ENABLED: '0', COMMUNITY_API_ENABLED: '0' };

describe('Internal catalog erasure endpoint', () => {
  it('requires a durable erasure marker and is not a browser-facing action', async () => {
    let erased = false;
    const guard: CommunityProfileGuard = async () => (erased ? 'erased' : 'active');
    const http = new CommunityHttp(new PublicationMemory(), guard);
    const request = (origin = COMMUNITY_ORIGIN, body: object = { profileId: id }) =>
      new Request(origin + COMMUNITY_ERASE_PATH, { method: 'POST', body: JSON.stringify(body) });
    expect(communityAction(COMMUNITY_PATH + 'erase-profile')).toBeUndefined();
    expect((await http.respond(request('https://games.example.test'), disabled)).status).toBe(404);
    expect((await http.respond(request(), disabled)).status).toBe(422);
    erased = true;
    expect((await http.respond(request(COMMUNITY_ORIGIN, { profileId: id, extra: true }), disabled)).status).toBe(400);
    expect((await http.respond(request(), disabled)).status).toBe(204);
    expect((await http.respond(request(), disabled)).status).toBe(204);
  });
});
