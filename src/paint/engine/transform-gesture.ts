import type { TransformSnapshot } from './transform-update-types.js';
import type { DirtyRegion } from './dirty-region.js';
import type { TransformLayer, TransformGesture, TransformPoint } from './transform-command-types.js';

type Input = {
  start: TransformPoint;
  handle: number;
  rotate: boolean;
  keyboard?: boolean;
  pointerId?: number;
  pendingSelection?: boolean;
  returnSourceId?: number | null;
};

export function createTransformGesture<S extends TransformSnapshot = TransformSnapshot>(
  layer: Pick<TransformLayer, 'id' | 'canvas'>,
  bounds: DirtyRegion,
  input: Input,
): TransformGesture<S> {
  return {
    kind: 'transform',
    layerId: layer.id,
    sourceCanvas: layer.canvas,
    original: bounds,
    bounds,
    angle: 0,
    changed: false,
    ...input,
  };
}
