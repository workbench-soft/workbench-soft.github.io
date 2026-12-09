import { PARTS, type Link, type Part } from '../shared/machine.ts';
import { hoistPort, isHoistType } from '../shared/machine-hoist-rules.ts';

export function paintHoistLink(g: CanvasRenderingContext2D, a: Part, b: Part, link: Link, scale: number) {
  if (!isHoistType(link.type)) return;
  const point = hoistPort(a, link.type);
  g.save();
  g.strokeStyle = '#d8bd91';
  g.lineWidth = 2 / scale;
  g.setLineDash([]);
  g.beginPath();
  const strands = link.type === 'hoistRight' ? (PARTS[a.kind].hoistRatio ?? 1) : 1;
  for (let strand = 0; strand < strands; strand++) {
    const offset = (strand - (strands - 1) / 2) * 4;
    g.moveTo(point.x + offset, point.y);
    g.lineTo(b.x + offset, b.y);
  }
  g.stroke();
  g.restore();
}
