import { describe, expect, it, vi } from 'vitest';
import { customRevisionClient } from './custom-revision-client.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';

const profileId = 'a'.repeat(32);
const signal = new AbortController().signal;

describe('Private mission library client', () => {
  it('validates bounded unique summaries and sends only the expected profile ID', async () => {
    const request = vi.fn<typeof fetch>();
    const client = customRevisionClient(request);
    const item = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
    request.mockResolvedValueOnce(Response.json({ revisions: [item] }));
    expect(await client.list(profileId, signal)).toEqual([item]);
    expect(request.mock.calls[0][0]).toBe('/games/profile/kinetic/custom-list');
    expect(request.mock.calls[0][1]).toMatchObject({
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      body: JSON.stringify({ expectedProfileId: profileId }),
    });
    request.mockResolvedValueOnce(Response.json({ revisions: [item, item] }));
    await expect(client.list(profileId, signal)).rejects.toThrow('Duplicate');
    request.mockResolvedValueOnce(Response.json({ revisions: [{ ...item, reference: [] }] }));
    await expect(client.list(profileId, signal)).rejects.toThrow('Invalid private mission summary');
    request.mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(client.list(profileId, signal)).rejects.toThrow('Profile session changed');
  });

  it('downloads only the exact content-addressed player challenge', async () => {
    const request = vi.fn<typeof fetch>();
    const client = customRevisionClient(request);
    const challenge = customAttemptFixture();
    const revisionId = await digest(challenge);
    const revision = { schemaVersion: 1, revisionId, challenge };
    request.mockResolvedValueOnce(Response.json({ revision }));
    expect(await client.read(profileId, revisionId, signal)).toEqual(challenge);
    request.mockResolvedValueOnce(Response.json({ revision: { ...revision, reference: [] } }));
    await expect(client.read(profileId, revisionId, signal)).rejects.toThrow('Invalid private revision');
    request.mockResolvedValueOnce(Response.json({ revision }));
    await expect(client.read(profileId, 'a'.repeat(64), signal)).rejects.toThrow('Invalid private revision');
  });
});
