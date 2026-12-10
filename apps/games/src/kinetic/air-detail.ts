import type { AirProfile } from '../shared/machine-air-profile.ts';

type Size = { w: number; h: number };

// Marks over the plain body of each G09 part: pleats and a spout, a basket, a lid and spout.
export function paintAir(g: CanvasRenderingContext2D, air: AirProfile, { w, h }: Size) {
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = '#2d2a26';
  g.beginPath();
  if (air.mode === 'bellows') {
    for (const x of [-0.25, 0, 0.25]) {
      g.moveTo(w * x - 4, -h / 2 + 3);
      g.lineTo(w * x + 4, 0);
      g.lineTo(w * x - 4, h / 2 - 3);
    }
    g.moveTo(w / 2 - 8, -3);
    g.lineTo(w / 2 - 2, 0);
    g.lineTo(w / 2 - 8, 3);
  } else if (air.mode === 'hot') {
    g.moveTo(-w * 0.32, -h * 0.1);
    g.quadraticCurveTo(0, h * 0.05, w * 0.32, -h * 0.1);
    g.moveTo(0, -h * 0.45);
    g.lineTo(0, h * 0.3);
    g.rect(-w * 0.1, h * 0.3, w * 0.2, h * 0.12);
  } else {
    g.moveTo(-w * 0.3, -h * 0.3);
    g.lineTo(w * 0.3, -h * 0.3);
    g.rect(-w * 0.08, -h / 2 + 2, w * 0.16, h * 0.12);
    g.moveTo(w * 0.3, -h * 0.05);
    g.lineTo(w / 2 - 2, -h * 0.25);
  }
  g.stroke();
  g.restore();
}
