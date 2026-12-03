import { PARTS, type Link, type Part } from '../shared/machine.ts';

export function wireAppearance(link: Link, selected: string, signals: ReadonlySet<string>) {
  if (link.type !== 'wire') return { selected: false, color: '#a1b8d0', width: 1.7 };
  const related = link.from === selected || link.to === selected;
  const high = signals.has(link.from);
  return {
    selected: related,
    color: related ? (high ? '#fff2a0' : '#a5e5ff') : high ? '#f5df83' : '#75bce9',
    width: related ? 3.2 : 1.7,
  };
}

export function paintWireEndpoint(
  g: CanvasRenderingContext2D,
  part: Part,
  label: string,
  scale: number,
  color: string,
) {
  g.save();
  g.setLineDash([]);
  g.strokeStyle = color;
  g.lineWidth = 2 / scale;
  g.beginPath();
  g.arc(part.x, part.y, 7 / scale, 0, Math.PI * 2);
  g.stroke();
  g.font = 'bold ' + 11 / scale + 'px system-ui';
  g.fillStyle = color;
  g.fillText(label, part.x + 10 / scale, part.y - PARTS[part.kind].h / 2 - 10 / scale);
  g.restore();
}
