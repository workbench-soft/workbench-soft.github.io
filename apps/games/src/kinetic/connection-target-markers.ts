import type { EditorState } from './state.ts';
import { connectionTargetGuidance } from './connection-target-guidance.ts';

export function paintConnectionTargets(s: EditorState) {
  const { markers } = connectionTargetGuidance(s);
  const g = s.g;
  const unit = 1 / s.scale;
  for (const { x, y, direct } of markers) {
    g.save();
    g.translate(x, y);
    g.scale(unit, unit);
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.fillStyle = '#101820';
    g.strokeStyle = direct ? '#a9f3ba' : '#ffdc9b';
    g.beginPath();
    if (direct) g.arc(0, 0, 11, 0, Math.PI * 2);
    else {
      g.moveTo(0, -12);
      g.lineTo(12, 0);
      g.lineTo(0, 12);
      g.lineTo(-12, 0);
      g.closePath();
    }
    g.fill();
    g.stroke();
    if (direct) {
      g.beginPath();
      g.moveTo(-5, 0);
      g.lineTo(-1, 4);
      g.lineTo(5, -4);
      g.stroke();
    }
    g.restore();
  }
}
