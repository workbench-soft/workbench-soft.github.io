import type { Kind } from '../shared/machine.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';

export function paintFieldRange(g: CanvasRenderingContext2D, kind: Kind) {
  const profile = fieldProfile(kind);
  if (!profile) return;
  const radius = profile.range * 40;
  g.save();
  g.strokeStyle = profile.polarity === 'repel' ? '#c3a4ff' : '#86d7ed';
  g.setLineDash([5, 5]);
  g.lineWidth = 1.5;
  g.beginPath();
  if (profile.kind === 'magnet') g.arc(0, 0, radius, 0, Math.PI * 2);
  else {
    const angle = Math.acos(profile.cone);
    g.moveTo(0, 0);
    g.arc(0, 0, radius, -angle, angle);
    g.closePath();
  }
  g.stroke();
  if (profile.polarity === 'repel') {
    g.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.beginPath();
      g.moveTo(radius - 22, 0);
      g.lineTo(radius - 8, 0);
      g.lineTo(radius - 14, -6);
      g.moveTo(radius - 8, 0);
      g.lineTo(radius - 14, 6);
      g.stroke();
    }
  }
  g.restore();
}
