// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommunityMissionBrowser } from './CommunityMissionBrowser.tsx';
import type { CommunityClient } from '../../kinetic/community-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { communitySummary } from '../../shared/machine-community-summary.ts';
import { shown } from './dom-test-support.ts';

const challenge = customAttemptFixture();
const summary = communitySummary('a'.repeat(64), 'b'.repeat(64), challenge);
const profileId = 'c'.repeat(32);
const report = vi.fn<CommunityClient['report']>(async () => 'recorded');
const client: CommunityClient = { list: async () => [summary], read: async () => challenge, report };
const disabledList = vi.fn<CommunityClient['list']>(async () => undefined);
afterEach(() => render(null, document.body));

describe('Disabled community browser', () => {
  beforeEach(async () => {
    disabledList.mockClear();
    render(
      <main>
        <h1>Kinetic</h1>
        <CommunityMissionBrowser client={{ ...client, list: disabledList }} />
      </main>,
      document.body,
    );
    await vi.waitFor(() => {
      if (disabledList.mock.calls.length !== 1) throw new Error('Expected one call of disabledList');
    });
  });

  it('does not display the catalog when disabled', () => {
    expect(document.querySelector('summary')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Community browser search', () => {
  beforeEach(async () => {
    render(<CommunityMissionBrowser client={client} profileId={profileId} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    const search = document.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = 'nonexistent';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (!shown('No missions match')) throw new Error("Missing text 'No missions match'");
    });
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (!document.querySelector('[aria-label="Play mission: Catch"]'))
        throw new Error('Missing document.querySelector(\'[aria-label="Play mission: Catch"]\')');
    });
  });

  it('restores the full catalog after an empty search', () => {
    expect(document.body.textContent).not.toContain('No missions match');
    expect(document.querySelector('[aria-label="Play mission: Catch"]')).not.toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
