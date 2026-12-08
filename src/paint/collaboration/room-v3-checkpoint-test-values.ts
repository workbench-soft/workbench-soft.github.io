import { v2Layer, v2Id } from './document-v2-fixture';
import type { v3CheckpointServiceFixture } from './room-v3-checkpoint-service-fixture';
import type { V3Membership } from './room-v3-membership-types';
import type { V3RasterInput } from './room-v3-prepare-raster';

export function checkpointMembership(f: Awaited<ReturnType<typeof v3CheckpointServiceFixture>>): V3Membership {
  return {
    ...f.options.credential,
    id: v2Id(81),
    origin: f.options.origin!,
    name: 'Shared artwork',
    identity: { name: 'Painter', color: '#3260cc' },
    member: f.owner,
    epoch: 1,
    revision: 3,
    initialized: true,
    updatedAt: Date.now(),
  };
}
export function rasterInput(epoch: number, revision: number, color: number): V3RasterInput {
  return {
    epoch,
    revision,
    layerId: v2Layer,
    patch: { pixelCount: 8, runs: [{ start: 0, rgba: Uint8Array.of(color, color + 1, color + 2, 255) }] },
  };
}
