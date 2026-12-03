import { PARTS, type Part } from '../shared/machine.ts';

export function mechanismDetail(g: CanvasRenderingContext2D, p: Part, selected: boolean) {
  const d = PARTS[p.kind];
  g.save();
  g.strokeStyle = '#203b4e';
  g.fillStyle = '#203b4e';
  g.lineWidth = 2;
  if (d.belt !== undefined) {
    for (let x = -d.w / 2 + 14; x < d.w / 2; x += 20) {
      const dir = Math.sign(d.belt);
      g.beginPath();
      g.moveTo(x - 4 * dir, -6);
      g.lineTo(x + 4 * dir, 0);
      g.lineTo(x - 4 * dir, 6);
      g.stroke();
    }
  } else if (d.pivot) {
    g.beginPath();
    g.arc(0, 0, 7, 0, Math.PI * 2);
    g.fill();
  } else if (d.field === 'magnet') {
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-13, -15);
    g.lineTo(-13, 13);
    g.lineTo(13, 13);
    g.lineTo(13, -15);
    g.stroke();
  } else if (d.field === 'fan') {
    g.beginPath();
    g.arc(0, 0, 18, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.rotate((Math.PI * 2) / 3);
      g.fillRect(-3, -15, 6, 15);
    }
    g.rotate(-Math.PI * 2);
  }
  if (selected && d.field) {
    g.strokeStyle = '#86d7ed';
    g.setLineDash([5, 5]);
    g.lineWidth = 1.5;
    g.beginPath();
    if (d.field === 'magnet') g.arc(0, 0, 220, 0, Math.PI * 2);
    else {
      const angle = Math.acos(0.65);
      g.moveTo(0, 0);
      g.arc(0, 0, 220, -angle, angle);
      g.closePath();
    }
    g.stroke();
  }
  g.restore();
}
