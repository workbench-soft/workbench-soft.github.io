import { PARTS, type Link, type Part } from '../shared/machine.ts';
import { hoistPort, isHoistType } from '../shared/machine-hoist-rules.ts';

export function paintHoistLink(g: CanvasRenderingContext2D, a: Part, b: Part, link: Link, scale: number, sag = 0) {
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
    // A slack strand bows sideways; a taut strand is straight.
    const midX = (point.x + b.x) / 2 + offset + (link.type === 'hoistLeft' ? -sag : sag);
    g.quadraticCurveTo(midX, (point.y + b.y) / 2, b.x + offset, b.y);
  }
  g.stroke();
  g.restore();
}
