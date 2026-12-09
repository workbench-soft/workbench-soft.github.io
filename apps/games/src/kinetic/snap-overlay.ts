import type { EditorState } from './state.ts';
import type { MechanicalSnap } from './mechanical-snap.ts';
import { PARTS } from '../shared/machine.ts';

export function paintSnap(s: EditorState, snap: MechanicalSnap) {
  const target = s.design.parts.find((part) => part.id === snap.target);
  if (!target) return;
  s.g.save();
  s.g.strokeStyle = '#ffdc9b';
  s.g.lineWidth = 2 / s.scale;
  s.g.setLineDash([4 / s.scale, 3 / s.scale]);
  s.g.beginPath();
  s.g.moveTo(snap.x, snap.y);
  s.g.lineTo(target.x, target.y);
  s.g.stroke();
  if (snap.point) {
    // Endpoint joins mark the exact meeting point, not only the anchor part.
    s.g.setLineDash([]);
    s.g.beginPath();
    s.g.arc(snap.point.x, snap.point.y, 6 / s.scale, 0, Math.PI * 2);
    s.g.stroke();
  }
  s.g.translate(target.x, target.y);
  s.g.rotate(target.a);
  const spec = PARTS[target.kind];
  s.g.strokeRect(-spec.w / 2 - 4, -spec.h / 2 - 4, spec.w + 8, spec.h + 8);
  s.g.restore();
}
