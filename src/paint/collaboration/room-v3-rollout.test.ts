import { expect, it } from 'vitest';
import { roomV3Rollout } from './room-v3-rollout';

it('keeps V3 disabled unless the compatibility flag is explicit', () => {
  expect(roomV3Rollout()).toBeUndefined();
  expect(
    roomV3Rollout({
      PUBLIC_PAINT_ENABLE_V3: 'false',
      PUBLIC_PAINT_CREATE_V3_ROOMS: 'true',
      PUBLIC_PAINT_ENABLE_V3_GENERATIONS: 'true',
    }),
  ).toBeUndefined();
});

it('enables V3 invitation support without changing the default room version', () => {
  expect(roomV3Rollout({ PUBLIC_PAINT_ENABLE_V3: 'true' })).toEqual({ createRooms: false });
  expect(roomV3Rollout({ PUBLIC_PAINT_ENABLE_V3: 'true', PUBLIC_PAINT_ENABLE_V3_GENERATIONS: 'true' })).toEqual({
    createRooms: false,
    enableGenerations: true,
  });
});

it('requires independent opt-ins for new V3 rooms and generation commands', () => {
  expect(
    roomV3Rollout({
      PUBLIC_PAINT_ENABLE_V3: 'true',
      PUBLIC_PAINT_CREATE_V3_ROOMS: 'true',
      PUBLIC_PAINT_ENABLE_V3_GENERATIONS: 'false',
    }),
  ).toEqual({ createRooms: true });
});
