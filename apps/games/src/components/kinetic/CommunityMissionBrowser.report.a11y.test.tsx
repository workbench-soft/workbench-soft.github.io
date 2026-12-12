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
afterEach(() => render(null, document.body));

describe('Community browser attempt and report', () => {
  beforeEach(async () => {
    report.mockClear();
    render(<CommunityMissionBrowser client={client} profileId={profileId} />, document.body);
    await vi.waitFor(() => {
      if (!document.querySelector('summary')) throw new Error("Missing document.querySelector('summary')");
    });
    document.querySelector('summary')?.click();
    await vi.waitFor(() => {
      if (!document.querySelector('[aria-label="Play mission: Catch"]'))
        throw new Error('Missing document.querySelector(\'[aria-label="Play mission: Catch"]\')');
    });
    document.querySelector<HTMLButtonElement>('[aria-label="Play mission: Catch"]')?.click();
    await vi.waitFor(() => {
      if (!shown('Parts used: 0 / 1')) throw new Error("Missing text 'Parts used: 0 / 1'");
    });
    const close = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Close player attempt',
    );
    close?.click();
    await vi.waitFor(() => {
      if (document.activeElement !== document.querySelector('summary'))
        throw new Error("Expected document.activeElement to be document.querySelector('summary'");
    });
    document.querySelectorAll('summary')[1]?.click();
    const reason = document.querySelector<HTMLSelectElement>('.community-mission-card select')!;
    reason.value = 'unsafe-text';
    reason.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (
        document.querySelector<HTMLButtonElement>('.community-mission-card button[type="submit"]')?.disabled !== false
      )
        throw new Error("Expected document.querySelector<HTMLButtonElement>('.community-mission");
    });
    reason.form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!shown('Report recorded')) throw new Error("Missing text 'Report recorded'");
    });
  });

  it('opens a mission, restores focus and reports as the current profile', () => {
    expect(report).toHaveBeenCalledWith(profileId, summary.listingId, 'unsafe-text', expect.any(AbortSignal));
    expect(document.querySelector('.community-mission-card')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
