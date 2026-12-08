import { describe, expect, it, vi } from 'vitest';
import { communityClient } from './community-client.ts';
import { communitySummary } from '../shared/machine-community-summary.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';

const signal = new AbortController().signal;
describe('Community catalog client', () => {
  it('hides the disabled catalog and validates listings and immutable revisions', async () => {
    const request = vi.fn<typeof fetch>();
    const client = communityClient(request);
    const challenge = customAttemptFixture();
    const revisionId = await digest(challenge);
    const summary = communitySummary('a'.repeat(64), revisionId, challenge);
    request.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expect(await client.list(signal)).toBeUndefined();
    request.mockResolvedValueOnce(Response.json({ disabled: true }));
    expect(await client.list(signal)).toBeUndefined();
    request.mockResolvedValueOnce(Response.json({ listings: [summary] }));
    expect(await client.list(signal)).toEqual([summary]);
    expect(request.mock.calls[2][1]).toMatchObject({ credentials: 'omit', cache: 'no-store' });
    request.mockResolvedValueOnce(Response.json({ listings: [summary, summary] }));
    await expect(client.list(signal)).rejects.toThrow('Invalid community catalog.');
    const revision = { schemaVersion: 1, revisionId, challenge };
    request.mockResolvedValueOnce(Response.json({ revision }));
    expect(await client.read(summary, signal)).toEqual(challenge);
    request.mockResolvedValueOnce(Response.json({ revision, reference: [] }));
    await expect(client.read(summary, signal)).rejects.toThrow('Community revision does not match');
    request.mockResolvedValueOnce(new Response(null, { status: 404 }));
    await expect(client.read(summary, signal)).rejects.toThrow('no longer available');
  });

  it('reports only with the expected authenticated profile and a bounded reason', async () => {
    const request = vi.fn<typeof fetch>();
    const client = communityClient(request);
    const profileId = 'a'.repeat(32);
    const listingId = 'b'.repeat(64);
    request.mockResolvedValueOnce(Response.json({ result: 'recorded' }));
    expect(await client.report(profileId, listingId, 'unsafe-text', signal)).toBe('recorded');
    expect(request.mock.calls[0][1]).toMatchObject({
      credentials: 'same-origin',
      body: JSON.stringify({ expectedProfileId: profileId, listingId, reason: 'unsafe-text' }),
    });
    request.mockResolvedValueOnce(Response.json({ result: 'recorded', reporter: 'secret' }));
    await expect(client.report(profileId, listingId, 'other', signal)).rejects.toThrow('Invalid community report');
  });
});
