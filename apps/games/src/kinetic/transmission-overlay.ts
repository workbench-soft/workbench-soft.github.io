import { PARTS, type Part, type Link } from '../shared/machine.ts';
import { validSpacing } from '../shared/machine-transmission-rules.ts';

export function paintTransmission(
  g: CanvasRenderingContext2D,
  a: Part,
  b: Part,
  link: Link,
  scale: number,
  disengaged = false,
) {
  g.save();
  const valid = validSpacing(a, b);
  g.strokeStyle = valid ? (disengaged ? '#8492a0' : '#d9c292') : '#f08787';
  g.lineWidth = 2 / scale;
  g.setLineDash(valid && !disengaged ? [] : [5 / scale, 4 / scale]);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  if (link.type === 'belt') {
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    const ra = PARTS[a.kind].w / 2;
    const rb = PARTS[b.kind].w / 2;
    const offset = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / Math.max(distance, 1))));
    for (const side of [-1, 1]) {
      const normal = angle + side * offset;
      // Each strand moves with the rim of one pulley, so a slipping belt shows marks drifting apart.
      if (valid && !disengaged) {
        g.setLineDash([7 / scale, 5 / scale]);
        g.lineDashOffset = side < 0 ? -a.a * ra : b.a * rb;
      }
      g.beginPath();
      g.moveTo(a.x + ra * Math.cos(normal), a.y + ra * Math.sin(normal));
      g.lineTo(b.x + rb * Math.cos(normal), b.y + rb * Math.sin(normal));
      g.stroke();
    }
  } else {
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }
  g.restore();
}
