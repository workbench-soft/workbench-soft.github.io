// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomRevisionLibrary } from './CustomRevisionLibrary.tsx';
import type { CustomRevisionClient } from '../../kinetic/custom-revision-client.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { buttonNamed } from './dom-test-support.ts';

const profileId = 'a'.repeat(32);
const first = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const second = { ...first, revisionId: 'c'.repeat(64), title: 'Launch' };
const challenge = customAttemptFixture();
async function issueLink() {
  return { code: profileId + '.' + 'd'.repeat(64), expiresAt: Date.now() + 60_000 };
}
const list = vi.fn<CustomRevisionClient['list']>(async () => [first, second]);
const issue = vi.fn<CustomShareClient['issue']>(issueLink);
const client: CustomRevisionClient = { list, read: async () => challenge };
const shareClient: CustomShareClient = {
  issue,
  revoke: async () => undefined,
  read: vi.fn<CustomShareClient['read']>(),
};
const disclosure = () => buttonNamed('Manage mission sharing')!;
const controls = () => document.getElementById(disclosure().getAttribute('aria-controls')!)!;
const mode = () => controls().querySelector('select')!;
afterEach(() => render(null, document.body));

describe('Verified private mission library share link', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<CustomRevisionLibrary profileId={profileId} client={client} shareClient={shareClient} />, document.body);
    document.querySelector('summary')?.click();
    buttonNamed('Load saved revisions')?.click();
    await vi.waitFor(() => {
      if (document.querySelector('select')?.value !== first.revisionId)
        throw new Error("Expected document.querySelector('select')?.value to be first.revisionId");
    });
    const select = document.querySelector('select')!;
    select.value = second.revisionId;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (document.querySelector('h4')?.textContent !== 'Launch')
        throw new Error("Expected document.querySelector('h4')?.textContent to be 'Launch'");
    });
    disclosure().click();
    await vi.waitFor(() => {
      if (controls().hidden !== false) throw new Error('Expected controls().hidden to be false');
    });
    mode().value = 'viewer';
    mode().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (buttonNamed('Generate or replace viewer link') === undefined)
        throw new Error("Missing buttonNamed('Generate or replace viewer link')");
    });
    disclosure().click();
    await vi.waitFor(() => {
      if (controls().hidden !== true) throw new Error('Expected controls().hidden to be true');
    });
    disclosure().click();
    await vi.waitFor(() => {
      if (controls().hidden !== false) throw new Error('Expected controls().hidden to be false');
    });
    if (mode().value !== 'viewer') throw new Error("Expected mode().value to be 'viewer'");
    if (issue.mock.calls.length !== 0) throw new Error('Unexpected call of issue');
    mode().value = 'player';
    mode().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (buttonNamed('Generate or replace player link') === undefined)
        throw new Error("Missing buttonNamed('Generate or replace player link')");
    });
    buttonNamed('Generate or replace player link')?.click();
    await vi.waitFor(() => {
      if (issue.mock.calls.length !== 1) throw new Error('Expected one call of issue');
    });
  });

  it('keeps the chosen mode and shares the exact saved revision', () => {
    expect(issue).toHaveBeenCalledWith(profileId, second.revisionId, expect.any(AbortSignal));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
