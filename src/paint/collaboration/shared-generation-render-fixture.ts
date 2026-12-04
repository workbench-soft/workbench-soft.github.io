import { vi } from 'vitest';
import { sharedRoomFixture } from './shared-room-fixture';

export const retained = {
  epoch: 1,
  revision: 1,
  expiresAt: 2000000000000,
  reason: 'resize' as const,
  width: 600,
  height: 400,
  layers: 3,
};
export const generationRenderPort = () => ({
  ...sharedRoomFixture(),
  checkpoint: vi.fn(async () => {}),
  openCurrent: vi.fn(async () => {}),
  generations: vi.fn(async () => ({ epoch: 2, revision: 2, retained: [retained] })),
  recoverGeneration: vi.fn(async () => {}),
  restoreGeneration: vi.fn(async () => {}),
  retireGeneration: vi.fn(async () => {}),
});
