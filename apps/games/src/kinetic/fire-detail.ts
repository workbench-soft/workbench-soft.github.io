import { PARTS, type Part } from '../shared/machine.ts';
import { paintLauncherDetail } from './launcher-detail.ts';

const line = (g: CanvasRenderingContext2D, points: number[]) => {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) {
    if (i === 0) g.moveTo(points[i], points[i + 1]);
    else g.lineTo(points[i], points[i + 1]);
  }
  g.stroke();
};

/** Cartoon markings for G01 parts in the 2D view: wicks, bands, hoops, fins, bricks and planks. */
export function paintFireDetail(g: CanvasRenderingContext2D, p: Part) {
  const spec = PARTS[p.kind];
  if (spec.launcher || spec.strike) return paintLauncherDetail(g, p);
  if (!spec.fire && !spec.breakable && p.kind !== 'detonator') return;
  const { w, h } = spec;
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = '#3b2a22';
  g.fillStyle = '#3b2a22';
  if (p.kind === 'candle') {
    line(g, [0, -h / 2, 0, -h / 2 - 6]);
  } else if (p.kind === 'match') {
    g.fillStyle = '#d8453c';
    g.beginPath();
    g.ellipse(w / 2 - 4, 0, 6, 5, 0, 0, Math.PI * 2);
    g.fill();
  } else if (p.kind === 'fuse') {
    for (let x = -w / 2 + 6; x < w / 2; x += 10) line(g, [x, h / 2, x + 5, -h / 2]);
  } else if (p.kind === 'flint') {
    line(g, [-w / 2 + 6, h / 2 - 4, -4, -h / 2 + 4, 6, h / 2 - 4, w / 2 - 6, -h / 2 + 4]);
  } else if (p.kind === 'dynamite') {
    g.fillStyle = '#f4e3c1';
    for (const x of [-w / 4, w / 4]) g.fillRect(x - 2, -h / 2, 4, h);
    line(g, [w / 2, 0, w / 2 + 7, -5]);
  } else if (p.kind === 'powderKeg') {
    for (const y of [-h / 3, h / 3]) line(g, [-w / 2, y, w / 2, y]);
    g.font = 'bold 12px system-ui';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('✶', 0, 0);
  } else if (p.kind === 'nitro') {
    g.fillStyle = '#e9fbe0';
    for (const [x, y] of [
      [-4, 4],
      [4, -2],
      [0, 9],
    ])
      g.fillRect(x - 1.5, y - 1.5, 3, 3);
    g.strokeRect(-w / 4, -h / 2 - 5, w / 2, 5);
  } else if (p.kind === 'rocket') {
    g.fillStyle = '#d8534e';
    g.beginPath();
    g.moveTo(-w / 2, -h / 2 + 12);
    g.lineTo(0, -h / 2 - 8);
    g.lineTo(w / 2, -h / 2 + 12);
    g.fill();
    for (const side of [-1, 1]) line(g, [(side * w) / 2, h / 2 - 12, side * (w / 2 + 7), h / 2]);
  } else if (p.kind === 'detonator') {
    g.fillRect(-2, -h / 2 - 14, 4, 14);
    g.fillRect(-12, -h / 2 - 18, 24, 5);
  } else if (spec.breakable === 'brick') {
    g.strokeStyle = '#f0d2c4';
    g.lineWidth = 1;
    for (let y = -h / 2 + 12, row = 0; y < h / 2; y += 12, row++) {
      line(g, [-w / 2, y, w / 2, y]);
      line(g, [row % 2 ? -w / 4 : w / 4, y - 12, row % 2 ? -w / 4 : w / 4, y]);
    }
  } else if (spec.breakable === 'wood') {
    g.strokeStyle = '#7d5a37';
    g.lineWidth = 1;
    line(g, [0, -h / 2, 0, h / 2]);
    for (const y of [-h / 3, h / 3]) g.strokeRect(-3, y - 3, 6, 6);
  }
  g.restore();
}
