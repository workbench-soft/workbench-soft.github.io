import { describe, expect, it } from 'vitest';
import { SYNC_BYTES } from '../src/kinetic/progress-sync-merge.ts';
import { personalSyncBody } from './machine-profile-personal-route.ts';

const cookie = { profileId: 'a'.repeat(32), token: 'b'.repeat(64) };
const post = (body: string) => new Request('https://p.test/', { method: 'POST', body });

describe('personal sync body at the profile router', () => {
  it('answers 413 for progress over the sync size, so the app suggests a backup file', async () => {
    const progress = 'x'.repeat(SYNC_BYTES + 2048);
    const response = await personalSyncBody(
      post(JSON.stringify({ expectedProfileId: cookie.profileId, progress })),
      cookie,
    );
    expect(response instanceof Response && response.status).toBe(413);
  });

  it('keeps 400 for malformed bodies and 409 for another profile', async () => {
    expect(((await personalSyncBody(post('{'), cookie)) as Response).status).toBe(400);
    const other = await personalSyncBody(post(JSON.stringify({ expectedProfileId: 'c'.repeat(32) })), cookie);
    expect((other as Response).status).toBe(409);
  });
});
