import type { Part } from '../shared/machine.ts';

export function paintSpring(g: CanvasRenderingContext2D, a: Part, b: Part, scale: number) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  g.save();
  g.translate(a.x, a.y);
  g.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  g.strokeStyle = '#a7cfbf';
  g.lineWidth = 2 / scale;
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(0, 0);
  for (let i = 1; i < 12; i++) {
    g.lineTo((length * i) / 12, (i % 2 ? 1 : -1) * Math.min(6, length / 12));
  }
  g.lineTo(length, 0);
  g.stroke();
  g.restore();
}
