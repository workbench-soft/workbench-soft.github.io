import { PARTS, type Part } from '../shared/machine.ts';
import { locked } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';

type Scene = Pick<EditorState, 'g' | 'scale' | 'current'>;

// Mission fixtures can be inspected and linked but not moved: mark them in 2D and 3D alike.
export function paintLocked(s: Scene) {
  for (const part of s.current.values()) if (locked(part.id)) paintLock(s, part);
}

function paintLock(s: Scene, part: Part) {
  const spec = PARTS[part.kind];
  if (!spec) return;
  const unit = 1 / Math.max(s.scale, 0.15);
  s.g.save();
  s.g.translate(part.x, part.y);
  s.g.rotate(part.a);
  s.g.strokeStyle = '#ffdc9b';
  s.g.lineWidth = 1.5 * unit;
  s.g.setLineDash([2 * unit, 3 * unit]);
  s.g.strokeRect(-spec.w / 2 - 3, -spec.h / 2 - 3, spec.w + 6, spec.h + 6);
  s.g.rotate(-part.a);
  // A padlock badge at the part's corner, sized in screen pixels.
  const r = 8 * unit;
  s.g.translate(spec.w / 2, -spec.h / 2);
  s.g.setLineDash([]);
  s.g.fillStyle = '#192b3d';
  s.g.beginPath();
  s.g.arc(0, 0, r, 0, Math.PI * 2);
  s.g.fill();
  s.g.stroke();
  s.g.fillStyle = '#ffdc9b';
  s.g.fillRect(-3.5 * unit, -1 * unit, 7 * unit, 5 * unit);
  s.g.beginPath();
  s.g.arc(0, -1 * unit, 2.5 * unit, Math.PI, 0);
  s.g.stroke();
  s.g.restore();
}
