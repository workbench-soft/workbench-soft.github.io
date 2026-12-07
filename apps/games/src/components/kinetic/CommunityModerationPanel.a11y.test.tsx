// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CommunityModerationPanel } from './CommunityModerationPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { communitySummary } from '../../shared/machine-community-summary.ts';
import type { ReviewItem } from '../../kinetic/community-moderation-schema.ts';
import type { CommunityModerationClient } from '../../kinetic/community-moderation-client.ts';

const profileId = 'a'.repeat(32);
const challenge = customAttemptFixture();
const item: ReviewItem = {
  summary: communitySummary('b'.repeat(64), 'c'.repeat(64), challenge),
  state: 'flagged',
  reasons: ['unsafe-text'],
};

function fixture(): CommunityModerationClient {
  return {
    list: vi.fn<CommunityModerationClient['list']>().mockResolvedValue([item]),
    inspect: vi.fn<CommunityModerationClient['inspect']>().mockResolvedValue({ review: item, challenge }),
    decide: vi.fn<CommunityModerationClient['decide']>().mockResolvedValue(undefined),
  };
}
function button(label: string) {
  return Array.from(document.querySelectorAll('button')).find((entry) => entry.textContent?.trim() === label);
}
afterEach(() => render(null, document.body));

describe('Accessible community moderation', () => {
  it('requires inspection and explicit confirmation before approval', async () => {
    const client = fixture();
    render(<CommunityModerationPanel profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => expect(document.querySelector('summary')).not.toBeNull());
    document.querySelector('summary')?.click();
    expect(button('Approve for community')).toBeUndefined();
    button('Inspect mission')?.click();
    await vi.waitFor(() => expect(button('Approve for community')?.disabled).toBe(true));
    expect(document.body.textContent).toContain('Unsafe or abusive text');
    expect(client.decide).not.toHaveBeenCalled();
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(button('Approve for community')?.disabled).toBe(false));
    await expect(document.body).toBeAccessible();
    button('Approve for community')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('No missions awaiting review.'));
    expect(client.decide).toHaveBeenCalledWith(profileId, item, 'approved', expect.any(AbortSignal));
    await vi.waitFor(() => expect(document.activeElement).toBe(document.querySelector('summary')));
    await expect(document.body).toBeAccessible();
  });

  it('hides unavailable access and fails closed after a stale decision', async () => {
    const client = fixture();
    vi.mocked(client.list).mockResolvedValueOnce(undefined);
    render(<CommunityModerationPanel profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => expect(client.list).toHaveBeenCalledOnce());
    expect(document.querySelector('summary')).toBeNull();
    render(null, document.body);
    vi.mocked(client.decide).mockRejectedValueOnce(Error('Review changed'));
    render(<CommunityModerationPanel profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => expect(document.querySelector('summary')).not.toBeNull());
    document.querySelector('summary')?.click();
    button('Inspect mission')?.click();
    await vi.waitFor(() => expect(button('Reject mission')?.disabled).toBe(true));
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(button('Reject mission')?.disabled).toBe(false));
    button('Reject mission')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Review changed'));
    expect(button('Reject mission')).toBeUndefined();
    expect(button('Refresh review queue')).toBeDefined();
    await expect(document.body).toBeAccessible();
  });
});
