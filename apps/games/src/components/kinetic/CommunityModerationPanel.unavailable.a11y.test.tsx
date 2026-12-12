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
const disabledList = vi.fn<CommunityModerationClient['list']>(async () => undefined);
const client: CommunityModerationClient = {
  list: async () => [item],
  inspect: async () => ({ review: item, challenge }),
  decide: async () => {
    throw Error('Review changed');
  },
};
afterEach(() => render(null, document.body));

describe('Unavailable community moderation', () => {
  beforeEach(async () => {
    disabledList.mockClear();
    render(
      <main>
        <h1>Kinetic</h1>
        <CommunityModerationPanel profileId={profileId} client={{ ...client, list: disabledList }} />
      </main>,
      document.body,
    );
    await vi.waitFor(() => {
      if (disabledList.mock.calls.length !== 1) throw new Error('Expected one call of disabledList');
    });
  });

  it('hides unavailable access', () => {
    expect(document.querySelector('summary')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Stale community moderation decision', () => {
  beforeEach(async () => {
    render(<CommunityModerationPanel profileId={profileId} client={client} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    buttonNamed('Inspect mission')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Reject mission')?.disabled !== true)
        throw new Error("Expected buttonNamed('Reject mission')?.disabled to be true");
    });
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Reject mission')?.disabled !== false)
        throw new Error("Expected buttonNamed('Reject mission')?.disabled to be false");
    });
    buttonNamed('Reject mission')?.click();
    await vi.waitFor(() => {
      if (!shown('Review changed')) throw new Error("Missing text 'Review changed'");
    });
  });

  it('fails closed after a stale decision', () => {
    expect(buttonNamed('Reject mission')).toBeUndefined();
    expect(buttonNamed('Refresh review queue')).toBeDefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
