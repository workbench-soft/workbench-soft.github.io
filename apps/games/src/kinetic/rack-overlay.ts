import type { Part } from '../shared/machine.ts';
import { rackPose, rackSpacing } from '../shared/machine-rack-rules.ts';

export function paintRackConnection(g: CanvasRenderingContext2D, a: Part, b: Part, parts: Part[], scale: number) {
  const pose = rackPose(a, b);
  if (!pose) return;
  const first = parts.find((p) => p.id === a.id);
  const second = parts.find((p) => p.id === b.id);
  const valid = !!first && !!second && rackSpacing(first, second);
  const { rack, pinion, along } = pose;
  g.save();
  g.strokeStyle = valid ? '#d9c292' : '#f08787';
  g.lineWidth = 2 / scale;
  g.setLineDash(valid ? [] : [5 / scale, 4 / scale]);
  g.beginPath();
  g.moveTo(pinion.x, pinion.y);
  g.lineTo(rack.x + along * Math.cos(rack.a), rack.y + along * Math.sin(rack.a));
  g.stroke();
  g.restore();
}
