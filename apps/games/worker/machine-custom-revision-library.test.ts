import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_PATH, profileCookieHeader } from './machine-profile-credential.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { CustomOwnerHttp } from './machine-custom-owner-http.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';
import { revisionKey } from './machine-custom-publication-record.ts';

const origin = 'https://games.example.test';
const id = 'a'.repeat(32);

describe('Private custom revision library', () => {
  it('lists only validated, newest-first summaries, scoped to the authenticated owner', async () => {
    const storage = new PublicationMemory();
    const publications = new CustomPublicationStore(storage);
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const cookie = profileCookieHeader({ profileId: id, token }).split(';')[0];
    const api = new CustomOwnerHttp(storage);
    const queue = new RoomQueue();
    const reply = (body: object, credential = cookie) =>
      api.respond(
        new Request(origin + PROFILE_PATH + '/' + id + '/custom-list', {
          method: 'POST',
          headers: { Origin: origin, Cookie: credential, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
        id,
        'custom-list',
        sessions,
        queue,
      );
    const envelope = { expectedProfileId: id };
    expect((await reply(envelope, '')).status).toBe(403);
    expect((await reply({ expectedProfileId: 'b'.repeat(32) })).status).toBe(409);
    expect((await reply({ ...envelope, includeReference: true })).status).toBe(400);
    expect(await (await reply(envelope)).json()).toEqual({ revisions: [] });
    const first = await publications.submit(publicationFixture());
    const second = await publications.submit(publicationFixture('Edited'));
    if (first.kind !== 'stored' || second.kind !== 'stored') throw Error('Expected verified revisions');
    const response = await reply(envelope);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const expected = [second, first].map(({ revision }) => ({
      revisionId: revision.revisionId,
      title: revision.challenge.level.title,
      description: revision.challenge.level.description,
      budget: revision.challenge.level.budget,
    }));
    expect(await response.json()).toEqual({ revisions: expected });
    expect(await new CustomPublicationStore(storage).list()).toEqual(expected);
    storage.entries.delete(revisionKey(first.revision.revisionId));
    expect((await reply(envelope)).status).toBe(503);
    await sessions.signOut(token);
    expect((await reply(envelope)).status).toBe(403);
  });
});
