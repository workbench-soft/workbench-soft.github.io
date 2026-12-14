import type { createTouchTracker } from '../engine/pointer-input.js';
import type { createSmartSelectionSession } from '../engine/smart-selection-session.js';
import type { Point, Bounds, ClientPoint, EditorGesture, Axis } from './types.js';
import type { TransformSources } from '../engine/transform-command-types.js';

// Initialized in dependency order by the editor entry point.
class InputState {
  declare smartRequest: number;
  declare smartImageVersion: number;
  declare smartPending: boolean;
  declare smartKeyboardPoint: Point | null;
  declare tool: string;
  declare selected: boolean;
  selectionVersion = 0;
  declare selectionBounds: Bounds | null;
  declare source: Point | null;
  healingSource: Point | null = null;
  declare sampling: boolean;
  declare altHeld: boolean;
  declare shiftHeld: boolean;
  declare commandHeld: boolean;
  declare clonePointer: ClientPoint | null;
  declare gesture: EditorGesture | null;
  declare space: boolean;
  declare lastNonMoveTool: string;
  declare altReturnTool: string | null;
  declare smartSelectionLayer: number | null;
  declare smartPickedLayer: number | null;
  declare hoverLock: { axis: Axis | null };
  declare touches: ReturnType<typeof createTouchTracker>;
  declare shapes: Set<string>;
  declare selections: Set<string>;
  declare hoverFrame: number | null;
  declare transformBounds: Bounds | null;
  declare smartRecognition: ReturnType<typeof createSmartSelectionSession>;
  declare transformSources: TransformSources;
}

export const input = new InputState();
