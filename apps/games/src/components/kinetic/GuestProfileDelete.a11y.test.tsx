// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profile, profileId, room } from './guest-profile-test-fixture.ts';

const button = (label: string) => [...document.querySelectorAll('button')].find((item) => item.textContent === label);

afterEach(() => render(null, document.body));

describe('Permanent profile deletion confirmation', () => {
  it('hides deletion when the server has not enabled it', async () => {
    const { api, onProfile } = guestProfileFixture();
    render(<GuestProfilePanel room={room} eligible client={api} onProfile={onProfile} />, document.body);
    await vi.waitFor(() => expect(onProfile).toHaveBeenCalledWith(profile));
    expect(button('Delete guest profile')).toBeUndefined();
  });

  it('requires confirmation, supports cancellation and announces accepted rather than completed deletion', async () => {
    const { api, onProfile, state } = guestProfileFixture();
    state.current = { kind: 'active', profile: { ...profile, deletionEnabled: true } };
    api.erase.mockImplementationOnce(async () => {
      state.current = { kind: 'signed-out' };
    });
    render(<GuestProfilePanel room={room} eligible client={api} onProfile={onProfile} />, document.body);
    document.querySelector('details')!.open = true;
    await vi.waitFor(() => expect(button('Delete guest profile')).toBeDefined());
    button('Delete guest profile')?.click();
    await vi.waitFor(() => expect(button('Request permanent deletion')?.disabled).toBe(true));
    const checkbox = () =>
      button('Request permanent deletion')?.closest('fieldset')?.querySelector<HTMLInputElement>('input');
    await vi.waitFor(() => expect(document.activeElement).toBe(checkbox()));
    await expect(document.body).toBeAccessible();
    checkbox()?.click();
    await vi.waitFor(() => expect(button('Request permanent deletion')?.disabled).toBe(false));
    button('Cancel deletion')?.click();
    await vi.waitFor(() => expect(button('Request permanent deletion')).toBeUndefined());
    expect(document.activeElement).toBe(button('Delete guest profile'));
    expect(api.erase).not.toHaveBeenCalled();
    button('Delete guest profile')?.click();
    await vi.waitFor(() => expect(button('Request permanent deletion')?.disabled).toBe(true));
    checkbox()?.click();
    await vi.waitFor(() => expect(button('Request permanent deletion')?.disabled).toBe(false));
    button('Request permanent deletion')?.click();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        'Profile deletion requested. All devices revoked; data cleanup continues.',
      ),
    );
    expect(api.erase).toHaveBeenCalledExactlyOnceWith(profileId);
    expect(onProfile).toHaveBeenLastCalledWith(undefined);
    expect(button('Delete guest profile')).toBeUndefined();
    await expect(document.body).toBeAccessible();
  });
});
