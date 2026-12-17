import { canPreviewPlanar } from './planar-placement-guard.ts';
import { editNoticeCopy } from './edit-notice-copy.ts';
import type { EditorState } from './state.ts';
import { isPart } from '../shared/machine.ts';
import { arrangedParts, arrangeAngle } from '../shared/machine-arrange-geometry.ts';
import { ROTATION_STEP } from '../shared/machine-mechanism-actions.ts';
import { selectedBases } from './group-translation.ts';
import { arrangementContext } from './arrange-model.ts';
import { rotationHandle } from './rotation-handle.ts';
import { ROTATION_TARGET_RADIUS } from './rotation-anchor.ts';
import { rotationDrags } from './rotation-state.ts';
import { finishRotationDrag } from './rotation-finish.ts';
import { world } from './viewport.ts';
import { canEditScene } from './scene-edit-guard.ts';

export function beginRotationDrag(s: EditorState, event: PointerEvent) {
  const handle = rotationHandle(s);
  if (!handle) return false;
  const rect = s.board.getBoundingClientRect();
  if (Math.hypot(event.clientX - rect.left - handle.x, event.clientY - rect.top - handle.y) > ROTATION_TARGET_RADIUS)
    return false;
  const point = world(s, event);
  rotationDrags.set(s, {
    bases: selectedBases(s),
    context: arrangementContext(s),
    centre: handle.centre,
    radius: handle.radius,
    offset: handle.offset,
    last: Math.atan2(point.y - handle.centre.y, point.x - handle.centre.x),
    total: 0,
    angle: 0,
    valid: true,
  });
  s.firstLink = '';
  s.invalidate();
  return true;
}

export function moveRotationDrag(s: EditorState, point: { x: number; y: number }, snap = false) {
  const drag = rotationDrags.get(s);
  if (!drag) return false;
  if (
    !canEditScene(s) ||
    drag.context !== arrangementContext(s) ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  ) {
    finishRotationDrag(s, false, editNoticeCopy().rotationChanged);
    return true;
  }
  if (Math.hypot(point.x - drag.centre.x, point.y - drag.centre.y) < 1e-6) return true;
  const next = Math.atan2(point.y - drag.centre.y, point.x - drag.centre.x);
  drag.total = Math.max(-2 * Math.PI, Math.min(2 * Math.PI, drag.total + arrangeAngle(next - drag.last)));
  drag.last = next;
  const angle = snap ? Math.round(drag.total / ROTATION_STEP) * ROTATION_STEP : drag.total;
  const preview = arrangedParts(drag.bases, { t: 'rotate', angle });
  drag.valid = preview.every(isPart) && canPreviewPlanar(s, preview);
  if (!drag.valid) return true;
  drag.angle = angle;
  for (const part of preview) s.current.set(part.id, part);
  return true;
}
