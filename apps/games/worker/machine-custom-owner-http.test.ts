import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_PATH, profileCookieHeader } from './machine-profile-credential.ts';
import { CustomOwnerHttp } from './machine-custom-owner-http.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { CUSTOM_SUBMISSION_INTERVAL_MS } from './machine-custom-owner-quota.ts';
import { publicationFixture, PublicationMemory } from './machine-custom-publication-fixture.ts';
import type { CustomOwnerAction } from './machine-custom-owner-path.ts';

const origin = 'https://games.example.test';
const id = 'a'.repeat(32);
const other = 'b'.repeat(32);

async function fixture() {
  const storage = new PublicationMemory();
  const sessions = new ProfileSessions(storage);
  const token = (await sessions.create())!;
  const cookie = profileCookieHeader({ profileId: id, token }).split(';')[0];
  let now = 1000;
  let owner = new CustomOwnerHttp(storage, () => now);
  const queue = new RoomQueue();
  const reply = (action: CustomOwnerAction, body: object, credential = cookie) =>
    owner.respond(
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
  const restart = () => {
    owner = new CustomOwnerHttp(storage, () => now);
  };
  const advance = () => {
    now += CUSTOM_SUBMISSION_INTERVAL_MS;
  };
  return { storage, sessions, token, reply, advance, restart };
}

describe('Authenticated custom publication', () => {
  it('stores and reads only the owner revision, and throttles across reconstruction', async () => {
    const { reply, advance, restart } = await fixture();
    const input = { expectedProfileId: id, submission: publicationFixture() };
    expect((await reply('custom-submit', input, '')).status).toBe(403);
    expect((await reply('custom-submit', { ...input, expectedProfileId: other })).status).toBe(409);
    const response = await reply('custom-submit', input);
    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const body = await response.json<{ kind: string; revision: { revisionId: string } }>();
    expect(body.kind).toBe('stored');
    expect(JSON.stringify(body)).not.toContain('Private hint');
    expect(JSON.stringify(body)).not.toContain('player-0');
    restart();
    expect((await reply('custom-submit', input)).status).toBe(429);
    const read = await reply('custom-read', { expectedProfileId: id, revisionId: body.revision.revisionId });
    expect(await read.json()).toEqual({ revision: body.revision });
    advance();
    expect((await reply('custom-submit', input)).status).toBe(200);
  });

  it('rejects oversized requests and forged wins, and denies revoked sessions', async () => {
    const { reply, sessions, token } = await fixture();
    expect((await reply('custom-read', { expectedProfileId: id, revisionId: 'x'.repeat(1024) })).status).toBe(400);
    const input = { expectedProfileId: id, submission: { ...publicationFixture(), won: true } };
    expect((await reply('custom-submit', input)).status).toBe(422);
    expect((await reply('custom-submit', { ...input, submission: publicationFixture() })).status).toBe(429);
    await sessions.signOut(token);
    expect((await reply('custom-read', { expectedProfileId: id, revisionId: 'c'.repeat(64) })).status).toBe(403);
  });
});
