// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import type { GuestProfile, GuestProfileClient } from '../../kinetic/guest-profile-client.ts';

const id = 'a'.repeat(32);
const profile: GuestProfile = { profileId: id, credits: { schemaVersion: 1, catalogVersion: 1, completed: [3] } };
const button = (name: string) =>
  [...document.querySelectorAll('button')].find((element) => element.textContent?.trim() === name)!;
afterEach(() => render(null, document.body));

function fixture(eligible = true) {
  const api = {
    read: vi.fn<GuestProfileClient['read']>().mockResolvedValue({ kind: 'active', profile }),
    create: vi.fn<GuestProfileClient['create']>(),
    redeem: vi.fn<GuestProfileClient['redeem']>(),
    signOut: vi.fn<GuestProfileClient['signOut']>(),
    revokeOthers: vi.fn<GuestProfileClient['revokeOthers']>(),
    transfer: vi.fn<GuestProfileClient['transfer']>(),
    link: vi.fn<GuestProfileClient['link']>().mockResolvedValue({ profileId: id, pending: true }),
  };
  const onProfile = vi.fn<(value?: GuestProfile) => void>();
  render(
    <GuestProfilePanel room={'b'.repeat(24)} eligible={eligible} client={api} onProfile={onProfile} />,
    document.body,
  );
  return { api, onProfile };
}

describe('Guest profile panel', () => {
  it('requires explicit linking and announces pending rather than delivered credit', async () => {
    const { api, onProfile } = fixture();
    await vi.waitFor(() => expect(button('Link or check this workshop')).toBeDefined());
    document.querySelector('details')!.open = true;
    expect(onProfile).toHaveBeenCalledWith(profile);
    button('Link or check this workshop').click();
    await vi.waitFor(() => expect(button('Confirm link workshop')).toBeDefined());
    expect(api.link).not.toHaveBeenCalled();
    button('Confirm link workshop').click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Credit delivery pending'));
    expect(api.link).toHaveBeenCalledExactlyOnceWith('b'.repeat(24), id);
    await expect(document.body).toBeAccessible();
  });

  it('prevents viewers and requires confirmation before signing out', async () => {
    const { api } = fixture(false);
    await vi.waitFor(() => expect(button('Link or check this workshop')?.disabled).toBe(true));
    document.querySelector('details')!.open = true;
    button('Sign out of guest profile').click();
    await vi.waitFor(() => expect(button('Confirm sign out')).toBeDefined());
    expect(document.body.textContent).toContain('last authorized device');
    expect(api.signOut).not.toHaveBeenCalled();
    button('Cancel access change').click();
    await vi.waitFor(() => expect(button('Confirm sign out')).toBeUndefined());
    expect(api.link).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
  });

  it('removes profile achievements and controls when access expires on refresh', async () => {
    const { api, onProfile } = fixture();
    await vi.waitFor(() => expect(onProfile).toHaveBeenCalledWith(profile));
    api.read.mockResolvedValue({ kind: 'expired' });
    button('Refresh profile progress').click();
    await vi.waitFor(() => expect(button('Clear expired profile session')).toBeDefined());
    expect(onProfile).toHaveBeenLastCalledWith(undefined);
    expect(button('Link or check this workshop')).toBeUndefined();
    expect(document.body.textContent).not.toContain('verified profile completions');
  });
});
