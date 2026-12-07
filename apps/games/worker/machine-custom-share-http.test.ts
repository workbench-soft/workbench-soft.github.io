import { describe, expect, it } from 'vitest';
import { CUSTOM_SHARE_PATH, CUSTOM_SHARE_INTERNAL_PATH } from './machine-custom-share-code.ts';
import { routeCustomShare, sharedRevisionResponse } from './machine-custom-share-http.ts';
import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { CustomShareStore } from './machine-custom-share-store.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';

const origin = 'https://games.example.test';
const owner = 'a'.repeat(32);

describe('Shared revision transport', () => {
  it('requires the explicit gate and forwards only a bounded bearer capability', async () => {
    const storage = new PublicationMemory();
    const publications = new CustomPublicationStore(storage);
    const result = await publications.submit(publicationFixture());
    if (result.kind !== 'stored') throw Error('Expected stored revision');
    const shares = new CustomShareStore(storage, publications);
    const issued = (await shares.issue(result.revision.revisionId))!;
    const code = owner + '.' + issued.token;
    const requests: Request[] = [];
    const binding = {
      idFromName: (name: string) => name,
      get: (name: string) => ({
        fetch: async (req: Request) => {
          expect(name).toBe(owner);
          requests.push(req.clone());
          return sharedRevisionResponse(req, shares);
        },
      }),
    } as unknown as DurableObjectNamespace;
    const request = (body: object, site = origin) =>
      new Request(origin + CUSTOM_SHARE_PATH + '?ignored=1', {
        method: 'POST',
        headers: { Origin: site, 'Content-Type': 'application/json', Cookie: 'private=secret' },
        body: JSON.stringify(body),
      });
    expect((await routeCustomShare(request({ code }), binding, false)).status).toBe(404);
    expect((await routeCustomShare(request({ code }, 'https://foreign.test'), binding, true)).status).toBe(403);
    expect((await routeCustomShare(request({ code, revisionId: result.revision.revisionId }), binding, true)).status).toBe(404);
    expect((await routeCustomShare(request({ code: 'a'.repeat(2000) }), binding, true)).status).toBe(404);
    expect(requests).toHaveLength(0);
    const response = await routeCustomShare(request({ code }), binding, true);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ mode: 'player', revision: result.revision });
    expect(requests[0].url).toBe(PROFILE_INTERNAL_ORIGIN + CUSTOM_SHARE_INTERNAL_PATH);
    expect(requests[0].headers.get('Cookie')).toBeNull();
    expect(await requests[0].json()).toEqual({ token: issued.token });
    await shares.revoke(result.revision.revisionId);
    expect((await routeCustomShare(request({ code }), binding, true)).status).toBe(404);
  });
});
