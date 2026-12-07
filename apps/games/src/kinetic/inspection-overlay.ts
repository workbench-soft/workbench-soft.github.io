import type { EditorState } from './state.ts';
import { currentInspection, inspectionState } from './inspection-state.ts';

export function paintInspection(s: EditorState) {
  if (!inspectionState(s).overlay) return;
  const frame = currentInspection(s),
    observed = frame?.observation;
  const part = observed && s.current.get(observed.id);
  if (!part || !observed) return;
  const g = s.g,
    speed = Math.hypot(observed.vx, observed.vy);
  g.save();
  g.lineWidth = 2 / s.scale;
  g.strokeStyle = '#f8dca0';
  for (const contact of observed.contacts) {
    const other = s.current.get(contact.id);
    if (!other || frame!.runControl.tick - contact.endTick > 1) continue;
    g.beginPath();
    g.moveTo(part.x, part.y);
    g.lineTo(other.x, other.y);
    g.stroke();
  }
  if (speed > 0.01) {
    const length = Math.min(90, Math.max(14, speed * 0.12)),
      a = Math.atan2(observed.vy, observed.vx);
    const x = part.x + Math.cos(a) * length,
      y = part.y + Math.sin(a) * length;
    g.strokeStyle = '#a9f3ba';
    g.beginPath();
    g.moveTo(part.x, part.y);
    g.lineTo(x, y);
    g.moveTo(x - Math.cos(a - 0.5) * 8, y - Math.sin(a - 0.5) * 8);
    g.lineTo(x, y);
    g.lineTo(x - Math.cos(a + 0.5) * 8, y - Math.sin(a + 0.5) * 8);
    g.stroke();
  }
  g.restore();
}
