// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SharedMissionPage } from './SharedMissionPage.tsx';
import { CustomShareControls } from './CustomShareControls.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';

const profileId = 'a'.repeat(32);
const code = profileId + '.' + 'b'.repeat(64);
const revisionId = 'c'.repeat(64);
const challenge = customAttemptFixture();

function fixture(mode: 'player' | 'viewer' = 'player'): CustomShareClient {
  return {
    issue: vi.fn<CustomShareClient['issue']>().mockResolvedValue({ code, expiresAt: Date.now() + 60_000 }),
    revoke: vi.fn<CustomShareClient['revoke']>().mockResolvedValue(undefined),
    read: vi.fn<CustomShareClient['read']>().mockResolvedValue({ challenge, revisionId, mode }),
  };
}

function button(label: string) {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label)!;
}

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
});

describe('Shared mission UI', () => {
  it('creates an explicit player link and clears it on revocation', async () => {
    const client = fixture();
    render(<CustomShareControls profileId={profileId} initialRevision={revisionId} client={client} />, document.body);
    const disclosure = button('Manage mission sharing');
    const controls = document.getElementById(disclosure.getAttribute('aria-controls')!)!;
    expect(controls.hidden).toBe(true);
    expect(client.issue).not.toHaveBeenCalled();
    disclosure.click();
    await vi.waitFor(() => expect(controls.hidden).toBe(false));
    expect(client.issue).not.toHaveBeenCalled();
    button('Generate or replace player link').click();
    await vi.waitFor(() => expect(document.querySelector<HTMLInputElement>('input[readonly]')?.value).toContain(code));
    await expect(document.body).toBeAccessible();
    expect(client.issue).toHaveBeenCalledWith(profileId, revisionId, expect.any(AbortSignal));
    button('Revoke player link').click();
    await vi.waitFor(() => expect(document.querySelector('output')?.textContent).toContain('revoked'));
    expect(client.revoke).toHaveBeenCalledWith(profileId, revisionId, expect.any(AbortSignal));
    expect(document.querySelector('input[readonly]')).toBeNull();
    await expect(document.body).toBeAccessible();
  });

  it('opens viewer access without construction, testing or saving controls', async () => {
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    const client = fixture('viewer');
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => expect(location.hash).toBe(''));
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(document.body.textContent).toContain('Read-only mission'));
    expect(document.body.textContent).not.toContain('Test construction');
    expect(document.body.textContent).not.toContain('Save attempt checkpoint');
    expect(document.querySelector('svg')).not.toBeNull();
    await expect(document.body).toBeAccessible();
  });

  it('removes the fragment secret, waits for an explicit open, and launches the normal player', async () => {
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    const client = fixture();
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => expect(location.hash).toBe(''));
    expect(client.read).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(document.querySelector('h3')?.textContent).toBe(challenge.level.title));
    expect(client.read).toHaveBeenCalledWith(code, expect.any(AbortSignal));
    expect(document.body.textContent).toContain('Parts used: 0 / 1');
    await expect(document.body).toBeAccessible();
  });
});
