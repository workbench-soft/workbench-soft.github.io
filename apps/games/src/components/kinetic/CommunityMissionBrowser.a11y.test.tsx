// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CommunityMissionBrowser } from './CommunityMissionBrowser.tsx';
import type { CommunityClient } from '../../kinetic/community-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { communitySummary } from '../../shared/machine-community-summary.ts';

const challenge = customAttemptFixture();
const summary = communitySummary('a'.repeat(64), 'b'.repeat(64), challenge);
const profileId = 'c'.repeat(32);
function fixture(): CommunityClient {
  return {
    list: vi.fn<CommunityClient['list']>().mockResolvedValue([summary]),
    read: vi.fn<CommunityClient['read']>().mockResolvedValue(challenge),
    report: vi.fn<CommunityClient['report']>().mockResolvedValue('recorded'),
  };
}
afterEach(() => render(null, document.body));
describe('Accessible community browser', () => {
  it('does not display the catalog when disabled', async () => {
    const client = fixture();
    vi.mocked(client.list).mockResolvedValue(undefined);
    render(<CommunityMissionBrowser client={client} />, document.body);
    await vi.waitFor(() => expect(client.list).toHaveBeenCalledOnce());
    expect(document.querySelector('summary')).toBeNull();
  });
  it('searches, opens a mission, restores focus and reports as the current profile', async () => {
    const client = fixture();
    render(<CommunityMissionBrowser client={client} profileId={profileId} />, document.body);
    await vi.waitFor(() => expect(document.querySelector('summary')).not.toBeNull());
    document.querySelector('summary')?.click();
    const search = document.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = 'nonexistent';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(document.body.textContent).toContain('No missions match'));
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(document.querySelector('[aria-label="Play mission: Catch"]')).not.toBeNull());
    await expect(document.body).toBeAccessible();
    document.querySelector<HTMLButtonElement>('[aria-label="Play mission: Catch"]')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 0 / 1'));
    const close = [...document.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Close player attempt',
    );
    close?.click();
    await vi.waitFor(() => expect(document.activeElement).toBe(document.querySelector('summary')));
    document.querySelectorAll('summary')[1]?.click();
    const reason = document.querySelector<HTMLSelectElement>('.community-mission-card select')!;
    reason.value = 'unsafe-text';
    reason.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() =>
      expect(document.querySelector<HTMLButtonElement>('.community-mission-card button[type="submit"]')?.disabled).toBe(
        false,
      ),
    );
    reason.form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(document.body.textContent).toContain('Report recorded'));
    expect(client.report).toHaveBeenCalledWith(profileId, summary.listingId, 'unsafe-text', expect.any(AbortSignal));
    expect(document.querySelector('.community-mission-card')).toBeNull();
    await expect(document.body).toBeAccessible();
  });
});
