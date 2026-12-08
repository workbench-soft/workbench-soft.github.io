import type { createStrokeCompositor } from '../engine/stroke-compositor.js';
import type { publishRasterCommits } from '../../../public/paint/modules/raster-commit-port.js';
import type { createCloneStamp } from '../engine/clone-stamp.js';
import type { createGestureQueue } from '../engine/gesture-queue.js';
import type { PointerSessionPorts } from '../engine/pointer-session-types.js';
import type { KeyboardPorts } from '../engine/keyboard-routing-types.js';
import type { MoveInput } from './input-types.js';

// Initialized in dependency order by the editor entry point.
class DrawingState {
  declare compositeStroke: ReturnType<typeof createStrokeCompositor>;
  declare publishRasterCommit: ReturnType<typeof publishRasterCommits>;
  declare cloneDab: ReturnType<typeof createCloneStamp>['cloneDab'];
  declare cloneLine: ReturnType<typeof createCloneStamp>['cloneLine'];
  declare gestureQueue: ReturnType<typeof createGestureQueue<MoveInput>>;
  declare pointerSessionPorts: PointerSessionPorts<PointerEvent>;
  declare keyboardPorts: KeyboardPorts<KeyboardEvent>;
}

export const drawing = new DrawingState();
