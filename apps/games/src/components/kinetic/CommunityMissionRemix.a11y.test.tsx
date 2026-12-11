// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CommunityMissionBrowser } from './CommunityMissionBrowser.tsx';
import type { CommunityClient } from '../../kinetic/community-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { communitySummary } from '../../shared/machine-community-summary.ts';

const challenge = customAttemptFixture();
const summary = communitySummary('a'.repeat(64), 'b'.repeat(64), challenge);
const button = (label: string) =>
  [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);
afterEach(() => render(null, document.body));

describe('Community listing remix', () => {
  it('forks a verified listing into a private draft attributed to its revision', async () => {
    const client: CommunityClient = {
      list: vi.fn<CommunityClient['list']>().mockResolvedValue([summary]),
      read: vi.fn<CommunityClient['read']>().mockResolvedValue(challenge),
      report: vi.fn<CommunityClient['report']>(),
    };
    render(<CommunityMissionBrowser client={client} />, document.body);
    await vi.waitFor(() => expect(document.querySelector('summary')).not.toBeNull());
    document.querySelector('summary')?.click();
    await vi.waitFor(() => expect(button('Play mission')).toBeDefined());
    button('Play mission')?.click();
    await vi.waitFor(() => expect(button('Create private remix draft')?.disabled).toBe(true));
    expect(document.body.textContent).not.toContain('Editor access');
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(button('Create private remix draft')?.disabled).toBe(false));
    button('Create private remix draft')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Remix source revision: ' + summary.revisionId));
    await expect(document.body).toBeAccessible();
  });
});
