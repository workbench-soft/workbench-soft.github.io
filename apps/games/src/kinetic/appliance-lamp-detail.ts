import { LAMP_SHADE } from '../shared/machine-light-sources.ts';

const INK = '#182b40';
const LIGHT = 'rgba(255, 236, 150, ';

/**
 * The G08 desk lamp over its plain body: base, stem, a shade that faces the
 * lamp's side, the pull cord with its bead, and a glow while it shines.
 */
export function paintLamp(
  g: CanvasRenderingContext2D,
  glow: number,
  { w, h }: { w: number; h: number },
  lit: boolean,
  flip = false,
) {
  const sx = LAMP_SHADE.x * w;
  const sy = LAMP_SHADE.y * h;
  g.save();
  g.scale(flip ? -1 : 1, 1);
  if (lit) {
    const light = g.createRadialGradient(sx, sy, 2, sx, sy, glow / 2);
    light.addColorStop(0, LIGHT + '0.75)');
    light.addColorStop(1, LIGHT + '0)');
    g.fillStyle = light;
    g.fillRect(sx - glow / 2, sy - glow / 2, glow, glow);
  }
  g.strokeStyle = INK;
  g.fillStyle = INK;
  g.lineWidth = 2;
  g.fillRect(-w * 0.4, h * 0.36, w * 0.8, h * 0.1);
  g.beginPath();
  g.moveTo(-w * 0.2, h * 0.36);
  g.lineTo(-w * 0.2, -h * 0.34);
  g.lineTo(sx - w * 0.12, sy - h * 0.06);
  g.stroke();
  g.save();
  g.translate(sx, sy);
  g.rotate(LAMP_SHADE.tilt);
  g.beginPath();
  g.moveTo(-w * 0.16, -h * 0.07);
  g.lineTo(w * 0.22, -h * 0.15);
  g.lineTo(w * 0.22, h * 0.15);
  g.lineTo(-w * 0.16, h * 0.07);
  g.closePath();
  if (lit) {
    g.fillStyle = LIGHT + '1)';
    g.fill();
  }
  g.stroke();
  g.restore();
  g.beginPath();
  g.moveTo(sx, sy + h * 0.12);
  g.lineTo(sx, h * 0.18);
  g.stroke();
  g.beginPath();
  g.arc(sx, h * 0.18, 2.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
