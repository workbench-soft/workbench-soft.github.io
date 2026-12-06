import type { createTouchTracker } from '../engine/pointer-input.js';
import type { createSmartSelectionSession } from '../engine/smart-selection-session.js';
import type { Point, Bounds, ClientPoint, EditorGesture, Axis } from './types.js';
import type { TransformSources } from '../engine/transform-command-types.js';

// Initialized in dependency order by the editor entry point.
class InputState {
  smartRequest!: number;
  smartImageVersion!: number;
  smartPending!: boolean;
  smartKeyboardPoint!: Point | null;
  tool!: string;
  selected!: boolean;
  selectionVersion = 0;
  selectionBounds!: Bounds | null;
  source!: Point | null;
  sampling!: boolean;
  altHeld!: boolean;
  shiftHeld!: boolean;
  commandHeld!: boolean;
  clonePointer!: ClientPoint | null;
  gesture!: EditorGesture | null;
  space!: boolean;
  lastNonMoveTool!: string;
  altReturnTool!: string | null;
  smartSelectionLayer!: number | null;
  smartPickedLayer!: number | null;
  hoverLock!: { axis: Axis | null };
  touches!: ReturnType<typeof createTouchTracker>;
  shapes!: Set<string>;
  selections!: Set<string>;
  hoverFrame!: number | null;
  transformBounds!: Bounds | null;
  smartRecognition!: ReturnType<typeof createSmartSelectionSession>;
  transformSources!: TransformSources;
}

export const input = new InputState();
