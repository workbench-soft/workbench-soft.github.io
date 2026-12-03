import type { Link, Part } from '../shared/machine.ts';
import { hoistPort, isHoistType } from '../shared/machine-hoist-rules.ts';

export function paintHoistLink(g: CanvasRenderingContext2D, a: Part, b: Part, link: Link, scale: number) {
  if (!isHoistType(link.type)) return;
  const point = hoistPort(a, link.type);
  g.save();
  g.strokeStyle = '#d8bd91';
  g.lineWidth = 2 / scale;
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(point.x, point.y);
  g.lineTo(b.x, b.y);
  g.stroke();
  g.restore();
}
