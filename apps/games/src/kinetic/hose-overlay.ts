import type { Part } from '../shared/machine.ts';
import { paintWireEndpoint } from './wire-highlight.ts';
import { canvasLabelCopy } from './canvas-label-copy.ts';

export function paintHose(
  g: CanvasRenderingContext2D,
  a: Part,
  b: Part,
  scale: number,
  pressure: number,
  selected: boolean,
) {
  const color = pressure > 0 ? '#45c9e3' : '#71899c';
  g.save();
  g.strokeStyle = color;
  g.lineWidth = (selected ? 5 : 3) / scale;
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  g.stroke();
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  g.save();
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(-6, -5);
  g.lineTo(4, 0);
  g.lineTo(-6, 5);
  g.stroke();
  g.restore();
  if (selected) {
    paintWireEndpoint(g, a, canvasLabelCopy().airOut, scale, color);
    paintWireEndpoint(g, b, canvasLabelCopy().airIn, scale, color);
  }
  g.restore();
}
