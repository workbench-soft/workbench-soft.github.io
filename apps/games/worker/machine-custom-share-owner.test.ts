import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_PATH, profileCookieHeader } from './machine-profile-credential.ts';
import { CustomOwnerHttp } from './machine-custom-owner-http.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { PublicationMemory, publicationFixture } from './machine-custom-publication-fixture.ts';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import type { CustomOwnerAction } from './machine-custom-owner-path.ts';

const origin = 'https://games.example.test';
const id = 'a'.repeat(32);

describe('Owner share management', () => {
  it('requires the owner session, binds the revision and refuses writes after revocation', async () => {
    const storage = new PublicationMemory();
    const publications = new CustomPublicationStore(storage);
    const saved = await publications.submit(publicationFixture());
    if (saved.kind !== 'stored') throw Error('Expected stored revision');
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const cookie = profileCookieHeader({ profileId: id, token }).split(';')[0];
    const api = new CustomOwnerHttp(storage);
    const queue = new RoomQueue();
    const reply = (action: CustomOwnerAction, body: object, credential = cookie) =>
      api.respond(
        new Request(origin + PROFILE_PATH + '/' + id + '/' + action, {
          method: 'POST',
          headers: { Origin: origin, Cookie: credential, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
        id,
        action,
        sessions,
        queue,
      );
    const input = { expectedProfileId: id, revisionId: saved.revision.revisionId };
    expect((await reply('custom-share', input, '')).status).toBe(403);
    expect((await reply('custom-share', { ...input, expectedProfileId: 'b'.repeat(32) })).status).toBe(409);
    expect((await reply('custom-share', { ...input, revisionId: 'b'.repeat(64) })).status).toBe(404);
    const response = await reply('custom-share', input);
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ mode: 'player', revisionId: input.revisionId });
    const viewer = await reply('custom-share', { ...input, mode: 'viewer' });
    expect(viewer.status).toBe(201);
    expect(await viewer.json()).toMatchObject({ mode: 'viewer', revisionId: input.revisionId });
    const editor = await reply('custom-share', { ...input, mode: 'editor' });
    expect(editor.status).toBe(201);
    expect(await editor.json()).toMatchObject({ mode: 'editor', revisionId: input.revisionId });
    expect((await reply('custom-share', { ...input, mode: 'owner' })).status).toBe(400);
    expect((await reply('custom-revoke-share', { ...input, mode: 'viewer' })).status).toBe(200);
    expect((await reply('custom-revoke-share', input)).status).toBe(200);
    await sessions.signOut(token);
    expect((await reply('custom-share', input)).status).toBe(403);
  });
});
