// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { SharedMissionPage } from './SharedMissionPage.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';

const first = 'a'.repeat(32) + '.' + 'b'.repeat(64);
const second = 'a'.repeat(32) + '.' + 'd'.repeat(64);
const revisionId = 'c'.repeat(64);
const challenge = customAttemptFixture();
const roles = [
  { challenge, revisionId, mode: 'viewer' as const },
  { challenge, revisionId, mode: 'player' as const },
];
const read: Mock<CustomShareClient['read']> = vi.fn<CustomShareClient['read']>(
  async () => roles[read.mock.calls.length - 1]!,
);
const client = { read, issue: vi.fn<CustomShareClient['issue']>(), revoke: vi.fn<CustomShareClient['revoke']>() };
const password = () => document.querySelector<HTMLInputElement>('input[type="password"]')?.value;

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
});

describe('Shared mission link for a different role', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + first);
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!String(document.body.textContent).includes('Read-only mission')) throw new Error('Not open yet');
    });
    location.hash = 'mission=' + second;
    await vi.waitFor(() => {
      if (location.hash !== '' || password() !== second) throw new Error('The new link has not loaded yet');
    });
  });

  it('waits in the same tab for explicit activation', () => {
    expect(read).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain('Read-only mission');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Opened shared mission link for a different role', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + first);
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!String(document.body.textContent).includes('Read-only mission')) throw new Error('Not open yet');
    });
    location.hash = 'mission=' + second;
    await vi.waitFor(() => {
      if (location.hash !== '' || password() !== second) throw new Error('The new link has not loaded yet');
    });
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!String(document.body.textContent).includes('Parts used: 0 / 1')) throw new Error('Not open yet');
    });
  });

  it('opens the different role only after explicit activation', () => {
    expect(read).toHaveBeenLastCalledWith(second, expect.any(AbortSignal));
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
