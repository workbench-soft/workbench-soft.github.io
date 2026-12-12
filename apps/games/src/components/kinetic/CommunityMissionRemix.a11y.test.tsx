// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommunityMissionBrowser } from './CommunityMissionBrowser.tsx';
import type { CommunityClient } from '../../kinetic/community-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { communitySummary } from '../../shared/machine-community-summary.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const challenge = customAttemptFixture();
const summary = communitySummary('a'.repeat(64), 'b'.repeat(64), challenge);
const client: CommunityClient = {
  list: async () => [summary],
  read: async () => challenge,
  report: vi.fn<CommunityClient['report']>(),
};
afterEach(() => render(null, document.body));

describe('Community listing remix', () => {
  beforeEach(async () => {
    render(<CommunityMissionBrowser client={client} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Play mission') === undefined) throw new Error("Missing buttonNamed('Play mission')");
    });
    buttonNamed('Play mission')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Create private remix draft')?.disabled !== true)
        throw new Error("Expected buttonNamed('Create private remix draft')?.disabled to be true");
    });
    if (shown('Editor access')) throw new Error("Unexpected text 'Editor access'");
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (buttonNamed('Create private remix draft')?.disabled !== false)
        throw new Error("Expected buttonNamed('Create private remix draft')?.disabled to be false");
    });
    buttonNamed('Create private remix draft')?.click();
    await vi.waitFor(() => {
      if (!shown('Remix source revision: ')) throw new Error("Missing text 'Remix source revision: '");
    });
  });

  it('forks a verified listing into a private draft attributed to its revision', () => {
    expect(document.body.textContent).toContain('Remix source revision: ' + summary.revisionId);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
