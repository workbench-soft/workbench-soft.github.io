import type { DirtyRegion } from './dirty-region.js';
import type { pickMoveLayer } from './layer-transform.js';
import type { LayerTransformGesture, TransformSnapshot } from './transform-update-types.js';

export type TransformPoint = { x: number; y: number };
export type TransformLayer = Parameters<typeof pickMoveLayer>[0][number];
export type TransformGesture<S extends TransformSnapshot = TransformSnapshot> = LayerTransformGesture<S> & {
  kind: 'transform';
  pointerId?: number;
  returnSourceId?: number | null;
};
export type TransformSources = {
  active(): TransformLayer;
  layers(): readonly TransformLayer[];
  editable(): boolean;
  selection(): { selected: boolean; bounds: DirtyRegion | null };
  frame(): DirtyRegion | null;
  bounds(canvas: HTMLCanvasElement): DirtyRegion | null;
  returnSource(): number | null;
  select(id: number): void;
  say(message: string): void;
};
