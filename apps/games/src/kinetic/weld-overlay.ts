import type { Part } from '../shared/machine.ts';
import { weldSpacing } from '../shared/machine-weld-rules.ts';

export function paintWeldConnection(g: CanvasRenderingContext2D, a: Part, b: Part, scale: number) {
  g.save();
  const valid = weldSpacing(a, b);
  g.strokeStyle = valid ? '#b6cbd2' : '#f08787';
  g.lineWidth = 4 / scale;
  g.setLineDash(valid ? [] : [5 / scale, 4 / scale]);
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  g.stroke();
  g.restore();
}
