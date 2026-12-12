// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfileProgressSync } from './GuestProfileProgressSync.tsx';
import type { ProfileSyncResult } from '../../kinetic/profile-progress-sync.ts';
import { shown } from './dom-test-support.ts';

const profileId = 'b'.repeat(32);
const merged = vi.fn<(id: string) => Promise<ProfileSyncResult>>(async () => ({
  kind: 'synced',
  completed: 4,
  changed: true,
}));
const unchanged = vi.fn<(id: string) => Promise<ProfileSyncResult>>(async () => ({
  kind: 'synced',
  completed: 1,
  changed: false,
}));
const failingSync = async (): Promise<ProfileSyncResult> => {
  throw Error('offline');
};
const updated = vi.fn<() => void>();
const status = () => document.querySelector('output')?.textContent;
afterEach(() =>
  act(() => {
    render(null, document.body);
  }),
);

describe('Guest profile progress synced on open', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    window.addEventListener('kinetic-campaign-updated', updated);
    render(<GuestProfileProgressSync profileId={profileId} locale="en" sync={merged} />, document.body);
    await vi.waitFor(() => {
      if (status() !== 'Personal progress synced: 4 completed missions on this profile.')
        throw new Error("Expected status() to be 'Personal progress synced: 4 completed missions on this profile.'");
    });
  });
  afterEach(() => window.removeEventListener('kinetic-campaign-updated', updated));

  it('syncs on open, announces the merged count and refreshes local views once', () => {
    expect(merged).toHaveBeenCalledTimes(1);
    expect(updated).toHaveBeenCalledTimes(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest profile progress queued and manual sync', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<GuestProfileProgressSync profileId={profileId} locale="en" sync={unchanged} interval={0} />, document.body);
    await vi.waitFor(() => {
      if (unchanged.mock.calls.length !== 1) throw new Error('Expected sync call 1');
    });
    window.dispatchEvent(new Event('kinetic-campaign-updated'));
    await vi.waitFor(() => {
      if (unchanged.mock.calls.length !== 2) throw new Error('Expected sync call 2');
    });
    await vi.waitFor(() => {
      if (document.querySelector('button')!.disabled !== false)
        throw new Error("Expected document.querySelector('button')!.disabled to be false");
    });
    document.querySelector('button')!.click();
    await vi.waitFor(() => {
      if (unchanged.mock.calls.length !== 3) throw new Error('Expected sync call 3');
    });
  });

  it('queues a sync after a local progress change and allows a manual sync', () => {
    expect(unchanged).toHaveBeenCalledTimes(3);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest profile progress sync that throws', () => {
  beforeEach(async () => {
    render(<GuestProfileProgressSync profileId={profileId} locale="en" sync={failingSync} />, document.body);
    await vi.waitFor(() => {
      if (!shown('sync failed', '//output')) throw new Error('Missing the failure status');
    });
  });

  it('reports a thrown sync as a failure', () => {
    expect(status()).toContain('sync failed');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
