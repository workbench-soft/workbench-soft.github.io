import type { V3Shape } from './machine-v3-shape.ts';

export const START_X = 150;
export const BOARD_WIDTH = 960;
export const TILT = 0.45;

/** The spot of the ramp on a board drawn left to right, and its place on the shown board for the hint. */
export function v3RampSpot({ floor, mirrored }: Pick<V3Shape, 'floor' | 'mirrored'>) {
  const x = START_X + 30;
  const y = floor - 80;
  const angle = Math.round((TILT * 180) / Math.PI);
  return { x, y, a: TILT, place: { x: mirrored ? BOARD_WIDTH - x : x, y, angle: mirrored ? -angle : angle } };
}
