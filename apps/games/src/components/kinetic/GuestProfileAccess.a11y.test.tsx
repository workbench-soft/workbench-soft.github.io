// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profile, room } from './guest-profile-test-fixture.ts';

const { api, onProfile, state } = guestProfileFixture();
afterEach(() => render(null, document.body));

describe('Viewer profile sign-out confirmation', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile };
    render(<GuestProfilePanel room={room} eligible={false} client={api} onProfile={onProfile} />, document.body);
    document.querySelector('details')!.open = true;
    await vi.waitFor(() => {
      if (document.querySelector('details > button:first-of-type')?.textContent !== 'Link or check this workshop') {
        throw new Error('Profile controls have not loaded');
      }
    });
    document.querySelector<HTMLButtonElement>('details > button:nth-of-type(4)')!.click();
    await vi.waitFor(() => {
      if (!document.querySelector('[aria-label="Confirm profile access change"]')) {
        throw new Error('Missing sign-out confirmation');
      }
    });
  });

  it('prevents viewer linking and requires confirmation before signing out', () => {
    expect(document.querySelector<HTMLButtonElement>('details > button:first-of-type')?.disabled).toBe(true);
    expect(document.querySelector('[aria-label="Confirm profile access change"] button')?.textContent).toBe(
      'Confirm sign out',
    );
    expect(document.body.textContent).toContain('last authorized device');
    expect(api.signOut).not.toHaveBeenCalled();
    expect(api.link).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Viewer profile sign-out cancellation', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile };
    render(<GuestProfilePanel room={room} eligible={false} client={api} onProfile={onProfile} />, document.body);
    document.querySelector('details')!.open = true;
    await vi.waitFor(() => {
      if (document.querySelector('details > button:first-of-type')?.textContent !== 'Link or check this workshop') {
        throw new Error('Profile controls have not loaded');
      }
    });
    document.querySelector<HTMLButtonElement>('details > button:nth-of-type(4)')!.click();
    await vi.waitFor(() => {
      if (!document.querySelector('[aria-label="Confirm profile access change"] button:last-of-type')) {
        throw new Error('Missing cancel control');
      }
    });
    document
      .querySelector<HTMLButtonElement>('[aria-label="Confirm profile access change"] button:last-of-type')!
      .click();
    await vi.waitFor(() => {
      if (document.querySelector('[aria-label="Confirm profile access change"]')) {
        throw new Error('Confirmation remains open');
      }
    });
  });

  it('cancels the access change without signing out or linking', () => {
    expect(document.querySelector('[aria-label="Confirm profile access change"]')).toBeNull();
    expect(api.signOut).not.toHaveBeenCalled();
    expect(api.link).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
