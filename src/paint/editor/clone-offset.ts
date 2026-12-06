import type { Point } from './types.js';

export function assertCloneOffset<G extends { offset?: Point }>(gesture: G): asserts gesture is G & { offset: Point } {
  if (!gesture.offset) throw new Error('The clone source offset is missing.');
}
