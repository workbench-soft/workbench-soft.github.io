// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommunityModerationPanel } from './CommunityModerationPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { communitySummary } from '../../shared/machine-community-summary.ts';
import type { ReviewItem } from '../../kinetic/community-moderation-schema.ts';
import type { CommunityModerationClient } from '../../kinetic/community-moderation-client.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const profileId = 'a'.repeat(32);
const challenge = customAttemptFixture();
const item: ReviewItem = {
  summary: communitySummary('b'.repeat(64), 'c'.repeat(64), challenge),
  state: 'flagged',
  reasons: ['unsafe-text'],
};
const decide = vi.fn<CommunityModerationClient['decide']>(async () => undefined);
const client: CommunityModerationClient = {
  list: async () => [item],
  inspect: async () => ({ review: item, challenge }),
  decide,
};
afterEach(() => render(null, document.body));

describe('Community moderation confirmation', () => {
  beforeEach(async () => {
    decide.mockClear();
    render(<CommunityModerationPanel profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    if (buttonNamed('Approve for community') !== undefined)
      throw new Error("Unexpected buttonNamed('Approve for community')");
    buttonNamed('Inspect mission')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Approve for community')?.disabled !== true)
        throw new Error("Expected buttonNamed('Approve for community')?.disabled to be true");
    });
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Approve for community')?.disabled !== false)
        throw new Error("Expected buttonNamed('Approve for community')?.disabled to be false");
    });
  });

  it('requires inspection and explicit confirmation before approval', () => {
    expect(document.body.textContent).toContain('Unsafe or abusive text');
    expect(decide).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Community moderation approval', () => {
  beforeEach(async () => {
    decide.mockClear();
    render(<CommunityModerationPanel profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    buttonNamed('Inspect mission')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Approve for community')?.disabled !== true)
        throw new Error("Expected buttonNamed('Approve for community')?.disabled to be true");
    });
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Approve for community')?.disabled !== false)
        throw new Error("Expected buttonNamed('Approve for community')?.disabled to be false");
    });
    buttonNamed('Approve for community')?.click();
    await vi.waitFor(() => {
      if (!shown('No missions awaiting review.')) throw new Error("Missing text 'No missions awaiting review.'");
    });
    await vi.waitFor(() => {
      if (document.activeElement !== document.querySelector('summary'))
        throw new Error("Expected document.activeElement to be document.querySelector('summary'");
    });
  });

  it('records the approval and returns focus to the queue', () => {
    expect(decide).toHaveBeenCalledWith(profileId, item, 'approved', expect.any(AbortSignal));
    expect(document.activeElement).toBe(document.querySelector('summary'));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
