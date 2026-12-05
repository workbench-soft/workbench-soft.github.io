import { vi } from 'vitest';
import type { SharedRoomControlsPort, SharePreview } from './shared-room-types';

export const roomPreview: SharePreview = Object.freeze({
  id: 'snapshot-1',
  name: 'Artwork',
  width: 600,
  height: 400,
  layers: 3,
  bytes: 2048,
});

export function sharedRoomFixture(): SharedRoomControlsPort {
  const state = Object.freeze({ mode: 'local' as const, busy: false });
  return {
    getSnapshot: () => state,
    subscribe: () => () => {},
    preview: vi.fn(async () => roomPreview),
    create: vi.fn(async () => {}),
    join: vi.fn(async () => {}),
    invite: vi.fn(async (role) => ({
      id: 'invite-1',
      role,
      expiresAt: 1000,
      url: 'https://workbench-soft.com/paint/#room=opaque&invite=secret',
    })),
    members: vi.fn(async () => []),
    invites: vi.fn(async () => []),
    updateMember: vi.fn(async () => {}),
    revokeMember: vi.fn(async () => {}),
    revokeInvite: vi.fn(async () => {}),
    recoveries: vi.fn(async () => []),
    resume: vi.fn(async () => {}),
    recover: vi.fn(async () => {}),
    forget: vi.fn(async () => {}),
  };
}
