import { PARTS, type Part } from '../shared/machine.ts';

export function paintRotor(g: CanvasRenderingContext2D, p: Part) {
  const spec = PARTS[p.kind];
  if (!spec.transmission) return;
  const radius = spec.w / 2;
  g.save();
  g.fillStyle = '#243b50';
  g.strokeStyle = '#243b50';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  g.stroke();
  const toothed = spec.transmission === 'gear' || !!spec.ratchet;
  const count = spec.ratchet ? Math.round((Math.PI * 2) / spec.ratchet) : toothed ? Math.round(spec.w / 5) : 4;
  for (let i = 0; i < count; i++) {
    g.rotate((Math.PI * 2) / count);
    g.fillRect(-2.5, -radius, 5, toothed ? 7 : radius * 0.55);
  }
  g.beginPath();
  g.arc(0, 0, 6, 0, Math.PI * 2);
  g.fill();
  if (spec.clutch) {
    g.strokeStyle = '#f7e8b3';
    g.beginPath();
    g.arc(0, 0, 13, 0.3, Math.PI - 0.3);
    g.stroke();
  }
  if (spec.clutchTorque !== undefined) {
    const pads = spec.clutchTorque >= 24 ? 6 : 3;
    g.save();
    g.fillStyle = '#f7e8b3';
    for (let i = 0; i < pads; i++) {
      g.rotate((Math.PI * 2) / pads);
      g.fillRect(-4, -19, 8, 5);
    }
    g.restore();
  }
  if (spec.drive !== undefined) {
    g.strokeStyle = '#f7e8b3';
    g.strokeRect(-9, -9, 18, 18);
  }
  g.restore();
}
