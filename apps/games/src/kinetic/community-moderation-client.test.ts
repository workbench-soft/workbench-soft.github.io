import { describe, expect, it, vi } from 'vitest';
import { communityModerationClient } from './community-moderation-client.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import { communitySummary } from '../shared/machine-community-summary.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';
import type { ReviewItem } from './community-moderation-schema.ts';

const profileId = 'a'.repeat(32);
const signal = new AbortController().signal;

describe('Community moderation client', () => {
  it('hides unauthorized review and validates the exact reviewed snapshot and decision', async () => {
    const request = vi.fn<typeof fetch>();
    const api = communityModerationClient(request);
    const challenge = customAttemptFixture();
    const revisionId = await digest(challenge);
    const item: ReviewItem = {
      summary: communitySummary('b'.repeat(64), revisionId, challenge),
      state: 'flagged',
      reasons: ['unsafe-text'],
    };
    const revision = { schemaVersion: 1, revisionId, challenge };
    request.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect(await api.list(profileId, signal)).toBeUndefined();
    request.mockResolvedValueOnce(Response.json({ listings: [item] }));
    expect(await api.list(profileId, signal)).toEqual([item]);
    request.mockResolvedValueOnce(Response.json({ listings: [{ ...item, ownerId: 'private' }] }));
    await expect(api.list(profileId, signal)).rejects.toThrow('custom-error:response');
    request.mockResolvedValueOnce(Response.json({ review: item, revision }));
    expect(await api.inspect(profileId, item, signal)).toEqual({ review: item, challenge });
    request.mockResolvedValueOnce(Response.json({ review: { ...item, reasons: ['other'] }, revision }));
    await expect(api.inspect(profileId, item, signal)).rejects.toThrow('custom-error:reviewChanged');
    request.mockResolvedValueOnce(Response.json({ review: item, revision: { ...revision, reference: [] } }));
    await expect(api.inspect(profileId, item, signal)).rejects.toThrow('custom-error:response');
    request.mockResolvedValueOnce(Response.json({ decided: true }));
    await api.decide(profileId, item, 'approved', signal);
    expect(request.mock.calls.at(-1)?.[1]).toMatchObject({
      credentials: 'same-origin',
      cache: 'no-store',
      body: JSON.stringify({
        expectedProfileId: profileId,
        listingId: item.summary.listingId,
        expectedReports: 1,
        expectedState: 'flagged',
        decision: 'approved',
      }),
    });
    request.mockResolvedValueOnce(new Response(null, { status: 409 }));
    await expect(api.decide(profileId, item, 'rejected', signal)).rejects.toThrow('custom-error:reviewChanged');
  });
});
