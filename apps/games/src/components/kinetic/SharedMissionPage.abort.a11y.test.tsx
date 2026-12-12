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
const viewer = { challenge, revisionId, mode: 'viewer' as const };
const player = { challenge, revisionId, mode: 'player' as const };
// The first read answers late: only once the new link has aborted it.
const read: Mock<CustomShareClient['read']> = vi.fn<CustomShareClient['read']>((_code, signal) =>
  read.mock.calls.length === 1
    ? new Promise((resolve) => signal.addEventListener('abort', () => resolve(viewer)))
    : Promise.resolve(player),
);
const client = { read, issue: vi.fn<CustomShareClient['issue']>(), revoke: vi.fn<CustomShareClient['revoke']>() };
const password = () => document.querySelector<HTMLInputElement>('input[type="password"]')?.value;

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
});

describe('Pending shared mission read after a new link', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + first);
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (read.mock.calls.length !== 1) throw new Error('The mission has not been requested yet');
    });
    location.hash = 'mission=' + second;
    await vi.waitFor(() => {
      if (location.hash !== '' || password() !== second) throw new Error('The new link has not loaded yet');
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it('aborts the pending read and ignores its late result', () => {
    expect(read.mock.calls[0]![1].aborted).toBe(true);
    expect(document.querySelector('form')).not.toBeNull();
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('New shared mission link opened after an aborted read', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + first);
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (read.mock.calls.length !== 1) throw new Error('The mission has not been requested yet');
    });
    location.hash = 'mission=' + second;
    await vi.waitFor(() => {
      if (location.hash !== '' || password() !== second) throw new Error('The new link has not loaded yet');
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!String(document.body.textContent).includes('Parts used: 0 / 1')) throw new Error('Not open yet');
    });
  });

  it('opens the new link', () => {
    expect(read).toHaveBeenLastCalledWith(second, expect.any(AbortSignal));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
