import type { createStrokeCompositor } from '../engine/stroke-compositor.js';
import type { publishRasterCommits } from '../../../public/paint/modules/raster-commit-port.js';
import type { createCloneStamp } from '../engine/clone-stamp.js';
import type { createGestureQueue } from '../engine/gesture-queue.js';
import type { PointerSessionPorts } from '../engine/pointer-session-types.js';
import type { KeyboardPorts } from '../engine/keyboard-routing-types.js';
import type { MoveInput } from './input-types.js';

// Initialized in dependency order by the editor entry point.
class DrawingState {
  compositeStroke!: ReturnType<typeof createStrokeCompositor>;
  publishRasterCommit!: ReturnType<typeof publishRasterCommits>;
  cloneDab!: ReturnType<typeof createCloneStamp>['cloneDab'];
  cloneLine!: ReturnType<typeof createCloneStamp>['cloneLine'];
  gestureQueue!: ReturnType<typeof createGestureQueue<MoveInput>>;
  pointerSessionPorts!: PointerSessionPorts<PointerEvent>;
  keyboardPorts!: KeyboardPorts<KeyboardEvent>;
}

export const drawing = new DrawingState();
