import { vi } from 'vitest';
import type { GuestProfile, GuestProfileClient, GuestProfileStatus } from '../../kinetic/guest-profile-client.ts';

export const profileId = 'a'.repeat(32);
export const room = 'b'.repeat(24);
export const profile: GuestProfile = {
  profileId,
  credits: { schemaVersion: 1, catalogVersion: 1, completed: [3] },
};

export function guestProfileFixture() {
  const state: { current: GuestProfileStatus } = { current: { kind: 'active', profile } };
  return {
    state,
    api: {
      read: vi.fn<GuestProfileClient['read']>(async () => state.current),
      create: vi.fn<GuestProfileClient['create']>(),
      redeem: vi.fn<GuestProfileClient['redeem']>(),
      signOut: vi.fn<GuestProfileClient['signOut']>(),
      erase: vi.fn<GuestProfileClient['erase']>(),
      revokeOthers: vi.fn<GuestProfileClient['revokeOthers']>(),
      transfer: vi.fn<GuestProfileClient['transfer']>(),
      unlink: vi.fn<GuestProfileClient['unlink']>(),
      link: vi.fn<GuestProfileClient['link']>(async () => ({ profileId, pending: true })),
    },
    onProfile: vi.fn<(value?: GuestProfile) => void>(),
  };
}
