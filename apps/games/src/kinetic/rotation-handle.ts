import type { EditorState } from './state.ts';
import { arrangementBounds, arrangementCentre } from '../shared/machine-arrange-geometry.ts';
import { selectedBases } from './group-translation.ts';
import { arrangementModel } from './arrange-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { projectPoint } from './viewport-fit.ts';
import { rotationDrags } from './rotation-state.ts';
import { rotationAnchor, ROTATION_TARGET_RADIUS } from './rotation-anchor.ts';

export function rotationHandle(s: EditorState) {
  if (
    s.tool !== 'select' ||
    s.placement ||
    s.width < ROTATION_TARGET_RADIUS * 2 ||
    s.height < ROTATION_TARGET_RADIUS * 2 ||
    !arrangementModel(s, readSaveStatus(s)).rotate
  )
    return;
  const drag = rotationDrags.get(s),
    bases = drag?.bases ?? selectedBases(s);
  const centre = drag?.centre ?? arrangementCentre(bases),
    anchor =
      drag ??
      rotationAnchor(
        s,
        centre,
        Math.max(24 / s.scale, centre.y - Math.min(...bases.map((part) => arrangementBounds(part).top)) + 28 / s.scale),
      ),
    { radius, offset } = anchor,
    angle = offset + (drag?.angle ?? 0);
  const point = projectPoint(
      { x: centre.x + Math.sin(angle) * radius, y: centre.y - Math.cos(angle) * radius },
      s.orbit ? s : undefined,
    ),
    pivot = projectPoint(centre, s.orbit ? s : undefined);
  return {
    centre,
    radius,
    offset,
    x: point.x * s.scale + s.ox,
    y: point.y * s.scale + s.oy,
    pivot: { x: pivot.x * s.scale + s.ox, y: pivot.y * s.scale + s.oy },
    valid: drag?.valid ?? true,
  };
}

export function paintRotationHandle(s: EditorState) {
  const handle = rotationHandle(s);
  if (!handle) return;
  const g = s.g;
  g.save();
  g.setLineDash([]);
  g.lineWidth = 2;
  g.strokeStyle = handle.valid ? '#a9f3ba' : '#ffb4a7';
  g.fillStyle = '#142334';
  g.beginPath();
  g.moveTo(handle.pivot.x, handle.pivot.y);
  g.lineTo(handle.x, handle.y);
  g.stroke();
  g.beginPath();
  g.arc(handle.x, handle.y, 15, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(handle.x, handle.y, 7, -Math.PI * 0.8, Math.PI * 0.65);
  g.stroke();
  g.beginPath();
  g.moveTo(handle.x - 6, handle.y + 1);
  g.lineTo(handle.x - 5, handle.y + 7);
  g.lineTo(handle.x + 1, handle.y + 5);
  g.stroke();
  g.beginPath();
  g.arc(handle.pivot.x, handle.pivot.y, 3, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}
