// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfileProgressSync } from './GuestProfileProgressSync.tsx';

const profileId = 'b'.repeat(32);
const status = () => document.querySelector('output')?.textContent;
afterEach(() =>
  act(() => {
    render(null, document.body);
  }),
);

describe('Guest profile progress sync result too-large', () => {
  beforeEach(async () => {
    render(
      <GuestProfileProgressSync profileId={profileId} locale="en" sync={async () => ({ kind: 'too-large' })} />,
      document.body,
    );
    await vi.waitFor(() => {
      if (status() !== 'Personal progress is too large to sync. Export a backup file instead.')
        throw new Error(
          "Expected status() to be 'Personal progress is too large to sync. Export a backup file instead.'",
        );
    });
  });

  it('explains too-large', () => {
    expect(status()).toBe('Personal progress is too large to sync. Export a backup file instead.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest profile progress sync result failed', () => {
  beforeEach(async () => {
    render(
      <GuestProfileProgressSync profileId={profileId} locale="en" sync={async () => ({ kind: 'failed' })} />,
      document.body,
    );
    await vi.waitFor(() => {
      if (status() !== 'Personal progress sync failed. Progress stays on this device; try again later.')
        throw new Error(
          "Expected status() to be 'Personal progress sync failed. Progress stays on this device; try again later.'",
        );
    });
  });

  it('explains failed', () => {
    expect(status()).toBe('Personal progress sync failed. Progress stays on this device; try again later.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest profile progress sync result session-changed', () => {
  beforeEach(async () => {
    render(
      <GuestProfileProgressSync profileId={profileId} locale="en" sync={async () => ({ kind: 'session-changed' })} />,
      document.body,
    );
    await vi.waitFor(() => {
      if (status() !== 'Profile session changed. Refresh the profile and try again.')
        throw new Error("Expected status() to be 'Profile session changed. Refresh the profile and try again.'");
    });
  });

  it('explains session-changed', () => {
    expect(status()).toBe('Profile session changed. Refresh the profile and try again.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
