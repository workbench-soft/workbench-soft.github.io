import type { Camera } from 'three';
import { locked } from '../../shared/machine-levels.ts';
import type { EditorState } from '../state.ts';
import { moveHandles, paintMoveHandles } from './move-handles.ts';
import { paintHeightHandle, toScreen } from './overlay-2d.ts';
import type { SpatialRuntime } from './runtime.ts';
import { bounds, type Solid } from './solid.ts';

/** The same painted handles are used by pointer picking and context-tool positioning. */
export function paintSelectionHandles(
  s: EditorState,
  runtime: SpatialRuntime,
  camera: Camera,
  selected: Solid | null,
  editable: boolean,
) {
  runtime.knob = null;
  runtime.moveHandles = [];
  if (!selected || !editable || s.placement || locked(selected.id)) return;
  const top = toScreen(camera, [selected.center[0], bounds(selected).min[1], selected.center[2]], s.width, s.height);
  if (top.visible) runtime.knob = paintHeightHandle(s.g, top);
  runtime.moveHandles = moveHandles(camera, selected.center, s.width, s.height, runtime.knob);
  paintMoveHandles(s.g, runtime.moveHandles);
}
