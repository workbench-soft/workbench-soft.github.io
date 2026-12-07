// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profile, profileId, room } from './guest-profile-test-fixture.ts';

const { api, onProfile, state } = guestProfileFixture();
afterEach(() => render(null, document.body));

describe('Guest workshop link confirmation', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile };
    render(<GuestProfilePanel room={room} eligible={true} client={api} onProfile={onProfile} />, document.body);
    document.querySelector('details')!.open = true;
    await vi.waitFor(() => {
      if (document.querySelector('details > button:first-of-type')?.textContent !== 'Link or check this workshop') {
        throw new Error('Profile controls have not loaded');
      }
    });
    document.querySelector<HTMLButtonElement>('details > button:first-of-type')!.click();
    await vi.waitFor(() => {
      if (!document.querySelector('[aria-label="Confirm workshop link"]')) {
        throw new Error('Missing link confirmation');
      }
    });
  });

  it('requires explicit linking after the profile has loaded', () => {
    expect(onProfile).toHaveBeenCalledWith(profile);
    expect(document.querySelector('[aria-label="Confirm workshop link"] button')?.textContent).toBe(
      'Confirm link workshop',
    );
    expect(api.link).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Guest workshop link pending delivery', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile };
    render(<GuestProfilePanel room={room} eligible={true} client={api} onProfile={onProfile} />, document.body);
    document.querySelector('details')!.open = true;
    await vi.waitFor(() => {
      if (document.querySelector('details > button:first-of-type')?.textContent !== 'Link or check this workshop') {
        throw new Error('Profile controls have not loaded');
      }
    });
    document.querySelector<HTMLButtonElement>('details > button:first-of-type')!.click();
    await vi.waitFor(() => {
      if (!document.querySelector('[aria-label="Confirm workshop link"] button')) {
        throw new Error('Missing link confirmation');
      }
    });
    document.querySelector<HTMLButtonElement>('[aria-label="Confirm workshop link"] button')!.click();
    await vi.waitFor(() => {
      if (
        document.querySelector('details > output:first-of-type')?.textContent !==
        'Workshop linked. Credit delivery pending; check again to confirm.'
      ) {
        throw new Error('Missing pending status');
      }
    });
  });

  it('announces pending rather than delivered credit', () => {
    expect(api.link).toHaveBeenCalledExactlyOnceWith(room, profileId);
    expect(document.body.textContent).toContain('Credit delivery pending');
    expect(document.body.textContent).not.toContain('Workshop credits delivered.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
