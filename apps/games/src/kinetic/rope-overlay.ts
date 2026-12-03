import { PARTS, type Part } from '../shared/machine.ts';

export function paintRope(g: CanvasRenderingContext2D, a: Part, b: Part, length: number, scale: number) {
  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  // Illustrative sag only: the physical solver constrains the endpoints, not a chain of rope segments.
  const winch = PARTS[a.kind].winch || PARTS[b.kind].winch;
  const sag = winch ? 0 : Math.min(80, Math.sqrt(Math.max(0, length * length - distance * distance)) / 2);
  g.save();
  g.strokeStyle = distance > length + 1 ? '#f08787' : winch ? '#b5d7e6' : '#e5c38e';
  g.lineWidth = 2 / scale;
  g.setLineDash(distance > length + 1 ? [5 / scale, 4 / scale] : []);
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y);
  g.stroke();
  g.restore();
}
