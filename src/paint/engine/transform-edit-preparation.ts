import type { DirtyRegion } from './dirty-region.js';
import type { LayerTransformGesture } from './transform-update-types.js';

type Gesture = Pick<LayerTransformGesture, 'sourceCanvas' | 'original' | 'pendingSelection'>;
type Ports<S> = {
  active(): { canvas: HTMLCanvasElement; text?: unknown };
  bounds(canvas: HTMLCanvasElement): DirtyRegion | null | undefined;
  hasRetainedSource(canvas: HTMLCanvasElement): boolean;
  snapshot(): S;
  copy(): S;
  blank(): HTMLCanvasElement;
  replace(canvas: HTMLCanvasElement): void;
};

function matches(bounds: DirtyRegion | null | undefined, original: DirtyRegion) {
  if (!bounds) return false;
  return bounds.x === original.x && bounds.y === original.y && bounds.w === original.w && bounds.h === original.h;
}

// The transform renderer reconstructs the whole visible raster from its immutable
// source. A fresh destination needs no copy when every old pixel is covered.
export function createTransformEditPreparation<S>(ports: Ports<S>) {
  const rebuilt = new WeakSet<HTMLCanvasElement>();
  return (gesture: Gesture): S => {
    const layer = ports.active();
    const canvas = layer.canvas;
    if (gesture.pendingSelection || layer.text || gesture.sourceCanvas !== canvas) return ports.copy();
    const covered = ports.hasRetainedSource(canvas)
      ? rebuilt.has(canvas)
      : matches(ports.bounds(canvas), gesture.original);
    // Retained source metadata read from disk does not establish exact coverage.
    if (!covered) return ports.copy();
    const before = ports.snapshot();
    const destination = ports.blank();
    ports.replace(destination);
    rebuilt.add(destination);
    return before;
  };
}
