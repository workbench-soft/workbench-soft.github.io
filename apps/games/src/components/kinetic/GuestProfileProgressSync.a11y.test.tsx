// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GuestProfileProgressSync } from './GuestProfileProgressSync.tsx';
import { KINETIC_LANGS as KINETIC_LANGUAGES } from '../../kinetic/i18n/lang.ts';
import { profileSyncCopy } from '../../kinetic/profile-sync-copy.ts';
import type { ProfileSyncResult } from '../../kinetic/profile-progress-sync.ts';

const profileId = 'b'.repeat(32);
afterEach(() =>
  act(() => {
    render(null, document.body);
  }),
);
const failingSync = async (): Promise<ProfileSyncResult> => {
  throw Error('offline');
};
const status = () => document.querySelector('output')?.textContent;

describe('Guest profile personal progress sync', () => {
  it('syncs on open, announces the merged count and refreshes local views once', async () => {
    const sync = vi.fn<(id: string) => Promise<ProfileSyncResult>>(async () => ({
      kind: 'synced',
      completed: 4,
      changed: true,
    }));
    const updated = vi.fn<() => void>();
    window.addEventListener('kinetic-campaign-updated', updated);
    render(<GuestProfileProgressSync profileId={profileId} locale="en" sync={sync} />, document.body);
    await vi.waitFor(() => expect(status()).toBe('Personal progress synced: 4 completed missions on this profile.'));
    expect(sync).toHaveBeenCalledTimes(1);
    expect(updated).toHaveBeenCalledTimes(1);
    await expect(document.body).toBeAccessible();
    window.removeEventListener('kinetic-campaign-updated', updated);
  });

  it('queues a sync after a local progress change and allows a manual sync', async () => {
    const sync = vi.fn<(id: string) => Promise<ProfileSyncResult>>(async () => ({
      kind: 'synced',
      completed: 1,
      changed: false,
    }));
    render(<GuestProfileProgressSync profileId={profileId} locale="en" sync={sync} interval={0} />, document.body);
    await vi.waitFor(() => expect(sync).toHaveBeenCalledTimes(1));
    window.dispatchEvent(new Event('kinetic-campaign-updated'));
    await vi.waitFor(() => expect(sync).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(document.querySelector('button')!.disabled).toBe(false));
    document.querySelector('button')!.click();
    await vi.waitFor(() => expect(sync).toHaveBeenCalledTimes(3));
  });

  it.each([
    ['too-large', 'Personal progress is too large to sync. Export a backup file instead.'],
    ['failed', 'Personal progress sync failed. Progress stays on this device; try again later.'],
    ['session-changed', 'Profile session changed. Refresh the profile and try again.'],
  ] as const)('explains %s', async (kind, text) => {
    render(<GuestProfileProgressSync profileId={profileId} locale="en" sync={async () => ({ kind })} />, document.body);
    await vi.waitFor(() => expect(status()).toBe(text));
  });

  it('reports a thrown sync as a failure', async () => {
    render(<GuestProfileProgressSync profileId={profileId} locale="en" sync={failingSync} />, document.body);
    await vi.waitFor(() => expect(status()).toContain('sync failed'));
  });

  it('ships every label in all nine languages', () => {
    const english = profileSyncCopy('en');
    const keys = ['note', 'action', 'syncing', 'synced', 'tooLarge', 'failed', 'session'] as const;
    const missing = KINETIC_LANGUAGES.flatMap((lang) =>
      keys.filter((key) => !profileSyncCopy(lang)[key]).map((key) => lang + '.' + key),
    );
    const same = KINETIC_LANGUAGES.filter((lang) => lang !== 'en').flatMap((lang) =>
      keys.filter((key) => profileSyncCopy(lang)[key] === english[key]).map((key) => lang + '.' + key),
    );
    expect(missing).toEqual([]);
    expect(same).toEqual([]);
    expect(KINETIC_LANGUAGES.map((lang) => profileSyncCopy(lang).lang)).toEqual([...KINETIC_LANGUAGES]);
    expect(KINETIC_LANGUAGES.filter((lang) => !profileSyncCopy(lang).syncedCount(7).includes('7'))).toEqual([]);
  });
});
