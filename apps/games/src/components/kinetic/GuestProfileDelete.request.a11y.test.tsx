// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profile, profileId, room } from './guest-profile-test-fixture.ts';
import { shown } from './dom-test-support.ts';

const { api, onProfile, state } = guestProfileFixture();
const button = (label: string) =>
  Array.from(document.querySelectorAll('button')).find((item) => item.textContent === label);
const checkbox = () =>
  button('Request permanent deletion')?.closest('fieldset')?.querySelector<HTMLInputElement>('input');
const accepted = 'Profile deletion requested. All devices revoked; data cleanup continues.';
afterEach(() => render(null, document.body));

describe('Permanent profile deletion requested', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile: { ...profile, deletionEnabled: true } };
    render(<GuestProfilePanel room={room} eligible client={api} onProfile={onProfile} />, document.body);
    document.querySelector('details')!.open = true;
    await vi.waitFor(() => {
      if (button('Delete guest profile') === undefined) throw new Error("Missing button('Delete guest profile')");
    });
    button('Delete guest profile')?.click();
    await vi.waitFor(() => {
      if (button('Request permanent deletion')?.disabled !== true)
        throw new Error("Expected button('Request permanent deletion')?.disabled to be true");
    });
    checkbox()?.click();
    await vi.waitFor(() => {
      if (button('Request permanent deletion')?.disabled !== false)
        throw new Error("Expected button('Request permanent deletion')?.disabled to be false");
    });
    // The server signs the profile out once it accepts the deletion request.
    state.current = { kind: 'signed-out' };
    button('Request permanent deletion')?.click();
    await vi.waitFor(() => {
      if (!shown(accepted)) throw new Error('Missing text accepted');
    });
  });

  it('announces accepted rather than completed deletion', () => {
    expect(api.erase).toHaveBeenCalledExactlyOnceWith(profileId);
    expect(onProfile).toHaveBeenLastCalledWith(undefined);
    expect(button('Delete guest profile')).toBeUndefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
