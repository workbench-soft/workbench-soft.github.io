export const PUFF_MS = 700;
type Pen = CanvasRenderingContext2D;

export const flicker = (now: number, { x }: { x: number }) => 1 + 0.18 * Math.sin(now / 70 + x);

function flame(g: Pen, size: number, wave: number) {
  const h = 16 * size * wave;
  for (const [color, scale] of [
    ['#f08a2e', 1],
    ['#ffe27a', 0.55],
  ] as const) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, -h * scale);
    g.quadraticCurveTo(7 * Math.abs(size) * scale, 0, 0, 5 * scale);
    g.quadraticCurveTo(-7 * Math.abs(size) * scale, 0, 0, -h * scale);
    g.fill();
  }
}

/** A flame at the pen's origin, or the soot a spent part keeps. A negative size points it down. */
export function paintBurn(g: Pen, mark: 'burning' | 'spent', size: number, wave: number) {
  if (mark === 'burning') return flame(g, size, wave);
  g.fillStyle = 'rgba(40, 32, 30, 0.55)';
  g.beginPath();
  g.arc(0, 0, 4, 0, Math.PI * 2);
  g.fill();
}

/** The cloud a blast leaves, `age` 0 to 1. Reduced motion keeps it still and drops the flash. */
export function paintPuff(g: Pen, puff: { x: number; y: number; r: number }, age: number, still: boolean) {
  g.save();
  g.globalAlpha = 1 - age;
  if (!still) {
    g.fillStyle = '#ffd25a';
    g.beginPath();
    g.arc(puff.x, puff.y, puff.r * (0.4 + age), 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#9aa0a8';
  for (let i = 0; i < 5; i++) {
    const turn = (i / 5) * Math.PI * 2;
    const spread = puff.r * (still ? 0.5 : 0.3 + age * 0.5);
    g.beginPath();
    g.arc(puff.x + Math.cos(turn) * spread, puff.y + Math.sin(turn) * spread, puff.r * 0.3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
