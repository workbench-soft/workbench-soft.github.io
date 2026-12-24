import type { Part } from '../../shared/machine.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import type { EditorState } from '../state.ts';
import { MAX_VIEW_SCALE, MIN_VIEW_SCALE } from '../viewport-fit.ts';
import { removeLastPoint } from './chute-draw.ts';
import { commitPose } from './commit.ts';
import { spatialKey } from './keys.ts';
import { isSpatial } from './mode.ts';
import { turn } from './rotation.ts';
import { spatialSession } from './session.ts';
import { IDENTITY, partQuat } from './types.ts';
import { selectionCount } from '../selection-state.ts';
import { moveSpatialGroup } from './group-move.ts';

const stepOf = (s: EditorState) => s.gridStep || 12;
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

function selectedPart(s: EditorState): Part | undefined {
  if (!canEditScene(s) || s.running) return;
  return s.design.parts.find((part) => part.id === s.selected);
}

/** Moves, lifts or turns the selected part; with a library part chosen, Page keys set the build height. */
export function spatialKeyDown(s: EditorState, e: KeyboardEvent): boolean {
  if (e.key === 'Backspace' && removeLastPoint(s)) return true;
  const command = spatialKey(e, stepOf(s));
  if (!command || e.ctrlKey || e.metaKey) return false;
  if (s.placement) {
    if (!('move' in command) || command.move[1] === 0) return false;
    spatialSession(s).gridY += command.move[1];
    s.invalidate();
    return true;
  }
  const base = selectedPart(s);
  if (!base) return false;
  if ('move' in command) {
    const [dx, dy, dz] = command.move;
    if (selectionCount(s) > 1) moveSpatialGroup(s, command.move);
    else commitPose(s, base, { ...base, x: base.x + dx, y: base.y + dy, z: (base.z ?? 0) + dz });
  } else
    commitPose(s, base, {
      ...base,
      q: partQuat(turn(base.q ?? IDENTITY, command.turn, command.degrees, command.free)),
      a: 0,
    });
  return true;
}

/** The wheel zooms; Shift with the wheel changes the build height, or lifts the selected part. */
export function spatialWheel(s: EditorState, e: WheelEvent) {
  const session = spatialSession(s);
  if (!e.shiftKey) {
    session.scale = Math.max(MIN_VIEW_SCALE, Math.min(MAX_VIEW_SCALE, session.scale * Math.exp(-e.deltaY * 0.0015)));
    return s.invalidate();
  }
  const by = Math.sign(e.deltaY || e.deltaX) * stepOf(s);
  const base = selectedPart(s);
  if (s.placement || !base) session.gridY += by;
  else if (selectionCount(s) > 1) moveSpatialGroup(s, [0, by, 0]);
  else commitPose(s, base, { ...base, y: base.y + by });
  s.invalidate();
}

export function bindSpatialKeys(s: EditorState) {
  window.addEventListener(
    'keydown',
    (e) => {
      if (!isSpatial(s) || typing(e.target) || !spatialKeyDown(s, e)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true },
  );
  s.board.addEventListener(
    'wheel',
    (e) => {
      if (!isSpatial(s)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      spatialWheel(s, e);
    },
    { capture: true, passive: false },
  );
}
