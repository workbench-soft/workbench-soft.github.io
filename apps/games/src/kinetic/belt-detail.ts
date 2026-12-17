/**
 * Conveyor arrows over the shaped belt body: the top run follows the
 * actual belt direction and the return run points back.
 */
export function paintBeltRuns(g: CanvasRenderingContext2D, w: number, h: number, belt: number) {
  const direction = Math.sign(belt);
  if (!direction) return;
  const count = Math.max(1, Math.floor(w / 20));
  const step = w / (count + 1);
  const half = Math.min(3, step / 3, h / 8);
  const runs = [
    [-h / 4, direction],
    [h / 4, -direction],
  ] as const;
  g.beginPath();
  for (let i = 1; i <= count; i++) {
    const x = -w / 2 + i * step;
    for (const [y, dir] of runs) {
      g.moveTo(x - half * dir, y - half);
      g.lineTo(x + half * dir, y);
      g.lineTo(x - half * dir, y + half);
    }
  }
  g.stroke();
}
