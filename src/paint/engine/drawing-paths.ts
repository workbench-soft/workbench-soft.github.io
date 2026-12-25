type Point = { x: number; y: number };
type ShapeSettings = { color: string; width: number; filled: boolean };
type ShapeOptions = { clamp: boolean; circleSteps: number; headShare: number; headMax: number };
type ShapeKind = 'line' | 'arrow' | 'rectangle' | 'circle';
type ShapePoints = (kind: ShapeKind, a: Point, b: Point, aspect: number, options: ShapeOptions) => Point[];

export function stroke(c: CanvasRenderingContext2D, a: Point, b: Point, width: number, color: string) {
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  c.stroke();
  if (a.x === b.x && a.y === b.y) {
    c.beginPath();
    c.arc(a.x, a.y, width / 2, 0, Math.PI * 2);
    c.fill();
  }
}

export function selectionPath(c: CanvasRenderingContext2D, t: string, a: Point, b: Point, points: readonly Point[]) {
  c.beginPath();
  if (t === 'lasso') {
    c.moveTo(a.x, a.y);
    for (const p of points) c.lineTo(p.x, p.y);
    c.closePath();
  } else if (t === 'ellipseSelect') {
    c.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
  } else c.rect(a.x, a.y, b.x - a.x, b.y - a.y);
}

export function shape(
  c: CanvasRenderingContext2D,
  t: string,
  a: Point,
  b: Point,
  g: ShapeSettings,
  w: number,
  h: number,
  shapePoints: ShapePoints,
) {
  c.strokeStyle = g.color;
  c.fillStyle = g.color;
  c.lineWidth = g.width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (t === 'ellipse' && !g.filled) {
    // Browsers leave pale spots where many short lines meet, so the outline is one curve.
    selectionPath(c, 'ellipseSelect', a, b, []);
    c.stroke();
    return;
  }
  const kind = t === 'rect' ? 'rectangle' : t === 'ellipse' ? 'circle' : t;
  if (kind !== 'rectangle' && kind !== 'circle' && kind !== 'line' && kind !== 'arrow') return;
  const normalize = (p: Point) => ({ x: p.x / w, y: p.y / h });
  const points = shapePoints(kind, normalize(a), normalize(b), w / h, {
    clamp: false,
    circleSteps: 256,
    headShare: 1,
    headMax: Math.max(10, g.width * 3) / h,
  });
  c.beginPath();
  for (const [i, p] of points.entries()) {
    if (i === 0) c.moveTo(p.x * w, p.y * h);
    else c.lineTo(p.x * w, p.y * h);
  }
  if (t === 'rect' || t === 'ellipse') c.closePath();
  if (g.filled && (t === 'rect' || t === 'ellipse')) c.fill();
  else c.stroke();
}
