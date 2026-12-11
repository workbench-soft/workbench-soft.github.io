/**
 * Conveyor arrows over the belt body: the top run points along the belt and
 * the bottom run points back, since the loop returns underneath.
 */
export function paintBeltRuns(g: CanvasRenderingContext2D, w: number, h: number, belt: number) {
  const runs = [
    [-h / 4, Math.sign(belt)],
    [h / 4, -Math.sign(belt)],
  ] as const;
  for (let x = -w / 2 + 14; x < w / 2; x += 20)
    for (const [y, dir] of runs) {
      g.beginPath();
      g.moveTo(x - 3 * dir, y - 3);
      g.lineTo(x + 3 * dir, y);
      g.lineTo(x - 3 * dir, y + 3);
      g.stroke();
    }
}
