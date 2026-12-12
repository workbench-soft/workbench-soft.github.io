// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profile, room } from './guest-profile-test-fixture.ts';

const { api, onProfile, state } = guestProfileFixture();
const button = (label: string) =>
  Array.from(document.querySelectorAll('button')).find((item) => item.textContent === label);
const checkbox = () =>
  button('Request permanent deletion')?.closest('fieldset')?.querySelector<HTMLInputElement>('input');
afterEach(() => render(null, document.body));

describe('Profile deletion not enabled by the server', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile };
    render(<GuestProfilePanel room={room} eligible client={api} onProfile={onProfile} />, document.body);
    await vi.waitFor(() => {
      if (onProfile.mock.lastCall?.[0] !== profile) throw new Error('Profile has not loaded');
    });
  });

  it('hides deletion when the server has not enabled it', () => {
    expect(onProfile).toHaveBeenCalledWith(profile);
    expect(button('Delete guest profile')).toBeUndefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Permanent profile deletion confirmation', () => {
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
    await vi.waitFor(() => {
      if (document.activeElement !== checkbox()) throw new Error('Expected document.activeElement to be checkbox()');
    });
  });

  it('requires confirmation and moves focus to it', () => {
    expect(document.activeElement).toBe(checkbox());
    expect(api.erase).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Permanent profile deletion cancelled', () => {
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
    button('Cancel deletion')?.click();
    await vi.waitFor(() => {
      if (button('Request permanent deletion') !== undefined)
        throw new Error("Unexpected button('Request permanent deletion')");
    });
  });

  it('supports cancellation and returns focus', () => {
    expect(document.activeElement).toBe(button('Delete guest profile'));
    expect(api.erase).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
