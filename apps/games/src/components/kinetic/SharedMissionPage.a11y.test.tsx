// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomShareControls } from './CustomShareControls.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';

const profileId = 'a'.repeat(32);
const code = profileId + '.' + 'b'.repeat(64);
const revisionId = 'c'.repeat(64);
const challenge = customAttemptFixture();
const client = {
  issue: vi.fn<CustomShareClient['issue']>().mockResolvedValue({ code, expiresAt: Date.now() + 60_000 }),
  revoke: vi.fn<CustomShareClient['revoke']>().mockResolvedValue(undefined),
  read: vi.fn<CustomShareClient['read']>().mockResolvedValue({ challenge, revisionId, mode: 'player' }),
};
const button = (label: string) =>
  Array.from(document.querySelectorAll('button')).find((item) => String(item.textContent).trim() === label)!;
const controls = () => document.getElementById(String(button('Manage mission sharing').getAttribute('aria-controls')))!;

afterEach(() => render(null, document.body));

describe('Collapsed mission sharing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    render(<CustomShareControls profileId={profileId} initialRevision={revisionId} client={client} />, document.body);
  });

  it('keeps sharing closed until asked', () => {
    expect(controls().hidden).toBe(true);
    expect(client.issue).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Opened mission sharing', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<CustomShareControls profileId={profileId} initialRevision={revisionId} client={client} />, document.body);
    button('Manage mission sharing').click();
    await vi.waitFor(() => {
      if (controls().hidden) throw new Error('Sharing controls have not opened yet');
    });
  });

  it('opens the controls without creating a link', () => {
    expect(controls().hidden).toBe(false);
    expect(client.issue).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
