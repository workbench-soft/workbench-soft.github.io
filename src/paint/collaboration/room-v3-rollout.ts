import type { V3CoordinatorSettings } from './room-v3-coordinator-types';

type Flags = {
  PUBLIC_PAINT_ENABLE_V3?: string;
  PUBLIC_PAINT_CREATE_V3_ROOMS?: string;
  PUBLIC_PAINT_ENABLE_V3_GENERATIONS?: string;
};

export function roomV3Rollout(flags: Flags = {}): V3CoordinatorSettings | undefined {
  if (flags.PUBLIC_PAINT_ENABLE_V3 !== 'true') return undefined;
  return {
    createRooms: flags.PUBLIC_PAINT_CREATE_V3_ROOMS === 'true',
    ...(flags.PUBLIC_PAINT_ENABLE_V3_GENERATIONS === 'true' ? { enableGenerations: true } : {}),
  };
}
