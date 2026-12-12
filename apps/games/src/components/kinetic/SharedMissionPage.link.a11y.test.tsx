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

describe('Generated player link', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<CustomShareControls profileId={profileId} initialRevision={revisionId} client={client} />, document.body);
    button('Manage mission sharing').click();
    await vi.waitFor(() => {
      if (controls().hidden) throw new Error('Sharing controls have not opened yet');
    });
    button('Generate or replace player link').click();
    await vi.waitFor(() => {
      const link = String(document.querySelector<HTMLInputElement>('input[readonly]')?.value);
      if (!link.includes(code)) throw new Error('The player link has not appeared yet');
    });
  });

  it('creates an explicit player link', () => {
    expect(document.querySelector<HTMLInputElement>('input[readonly]')?.value).toContain(code);
    expect(client.issue).toHaveBeenCalledWith(profileId, revisionId, expect.any(AbortSignal));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Revoked player link', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<CustomShareControls profileId={profileId} initialRevision={revisionId} client={client} />, document.body);
    button('Manage mission sharing').click();
    await vi.waitFor(() => {
      if (controls().hidden) throw new Error('Sharing controls have not opened yet');
    });
    button('Generate or replace player link').click();
    await vi.waitFor(() => {
      const link = String(document.querySelector<HTMLInputElement>('input[readonly]')?.value);
      if (!link.includes(code)) throw new Error('The player link has not appeared yet');
    });
    button('Revoke player link').click();
    await vi.waitFor(() => {
      if (!String(document.querySelector('output')?.textContent).includes('revoked'))
        throw new Error('Not revoked yet');
    });
  });

  it('clears the link on revocation', () => {
    expect(client.revoke).toHaveBeenCalledWith(profileId, revisionId, expect.any(AbortSignal));
    expect(document.querySelector('input[readonly]')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
