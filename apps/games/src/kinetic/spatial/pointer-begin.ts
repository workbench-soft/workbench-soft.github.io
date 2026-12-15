import { restoreContextTools } from '../context-tool-state.ts';
import { inspector } from '../inspector.ts';
import { selectCanvasPart } from '../saved-group-selection.ts';
import { locked } from '../../shared/machine-levels.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import { selectOnly, selectionCount, toggleSelection } from '../selection-state.ts';
import type { EditorState } from '../state.ts';
import { axisParameter } from './axis-drag.ts';
import { hitMoveHandle } from './move-handles.ts';
import { placeSpatial } from './commit.ts';
import { centerOf, onPlane } from './drag.ts';
import { captureSpatialGroup } from './group-drag.ts';
import { HANDLE_RADIUS, toScreen } from './overlay-2d.ts';
import { caster, pickPart, rayAt, updateGhost } from './pick.ts';
import type { SpatialRuntime } from './runtime.ts';
import { spatialSession, type Drag } from './session.ts';

function selectedDrag(s: EditorState, drag: Extract<Drag, { mode: 'move' | 'height' }>): Drag | null {
  return selectionCount(s) > 1 ? captureSpatialGroup(s, drag) : drag;
}

/** What a press starts: a height drag on the knob, a turn on a ring, a placement, a move or a view drag. */
export function beginPress(s: EditorState, runtime: SpatialRuntime, e: PointerEvent): Drag | null {
  const session = spatialSession(s);
  const camera = runtime.aimed(s);
  const pointer = e.pointerId;
  const view = (mode: 'orbit' | 'pan'): Drag => ({ mode, pointer, x: e.clientX, y: e.clientY });
  if (e.button === 1) return view('orbit');
  if (e.button === 2) return view('pan');
  const editable = canEditScene(s) && !s.running;
  const selected = s.design.parts.find((part) => part.id === s.selected);
  const r = s.board.getBoundingClientRect();
  const knob = runtime.knob;
  if (editable && !s.placement && selected && !locked(selected.id) && !e.shiftKey) {
    const handle = hitMoveHandle(runtime.moveHandles ?? [], e.clientX - r.left, e.clientY - r.top);
    if (handle) {
      const start = axisParameter(centerOf(selected), handle.axis, rayAt(s, camera, e));
      if (start === null) return null;
      return selectedDrag(s, {
        mode: 'move',
        pointer,
        base: { ...selected },
        grab: [0, 0, 0],
        axisDrag: { axis: handle.axis, start },
        moved: false,
      });
    }
  }
  if (
    editable &&
    !s.placement &&
    selected &&
    !locked(selected.id) &&
    !e.shiftKey &&
    knob &&
    Math.hypot(e.clientX - r.left - knob.x, e.clientY - r.top - knob.y) <= HANDLE_RADIUS + 4
  )
    return selectedDrag(s, { mode: 'height', pointer, base: { ...selected }, y: e.clientY, moved: false });
  const canTurn = editable && selected && !locked(selected.id) && !e.shiftKey && selectionCount(s) === 1;
  if (canTurn && !s.placement && s.scene) {
    const axis = runtime.parts(s.scene.scene).stage.ringAt(caster(s, camera, e));
    if (axis) {
      const c = toScreen(camera, centerOf(selected), s.width, s.height);
      const angle = (Math.atan2(e.clientY - r.top - c.y, e.clientX - r.left - c.x) * 180) / Math.PI;
      return { mode: 'turn', pointer, base: { ...selected }, axis, angle, moved: false };
    }
  }
  const ray = rayAt(s, camera, e);
  if (s.placement && editable) {
    const ghost = updateGhost(s, ray);
    if (ghost) placeSpatial(s, ghost.center, ghost.q);
    return null;
  }
  const id = pickPart(s, ray);
  if (!id) {
    selectOnly(s, '');
    inspector(s);
    return view(session.view === 'perspective' && !e.altKey ? 'orbit' : 'pan');
  }
  restoreContextTools(s);
  if (e.shiftKey) {
    toggleSelection(s, id);
    inspector(s);
    return null;
  }
  selectCanvasPart(s, id, e.altKey);
  inspector(s);
  const base = s.design.parts.find((part) => part.id === id);
  const point = base && editable ? onPlane(session.view, base, ray) : null;
  if (!base || locked(base.id) || !point) return null;
  const [x, y, z] = centerOf(base);
  const grab = [point[0] - x, point[1] - y, point[2] - z] as const;
  return selectedDrag(s, { mode: 'move', pointer, base: { ...base }, grab, moved: false });
}
