import type { Kind } from '../shared/machine.ts';
import { fieldProfile } from '../shared/machine-field-force.ts';

export function paintMagnet(g: CanvasRenderingContext2D, kind: Kind) {
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(-13, -15);
  g.lineTo(-13, 13);
  g.lineTo(13, 13);
  g.lineTo(13, -15);
  g.stroke();
  if (fieldProfile(kind)?.polarity !== 'repel') return;
  g.lineWidth = 2;
  g.beginPath();
  for (const direction of [-1, 1]) {
    g.moveTo(3 * direction, -3);
    g.lineTo(10 * direction, -3);
    g.lineTo(6 * direction, -7);
    g.moveTo(10 * direction, -3);
    g.lineTo(6 * direction, 1);
  }
  g.stroke();
}
