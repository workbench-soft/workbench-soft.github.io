type Point = { x: number; y: number };
type PressureEvent = { pointerType?: string; pressure?: number; type?: string };

// Pressure changes the footprint, not the gesture opacity. Mouse and touch keep their existing width.
export function strokePressure(kind: string, event: PressureEvent, previous = 1) {
  if (!['brush', 'pencil', 'eraser'].includes(kind)) return 1;
  if (event.pointerType !== 'pen') return previous;
  if (typeof event.pressure !== 'number' || !Number.isFinite(event.pressure) || event.type === 'pointerup')
    return previous;
  return Math.max(0.1, Math.min(1, event.pressure));
}

export function pressureSegments(
  a: Point,
  b: Point,
  width: number,
  from: number,
  to: number,
  draw: (a: Point, b: Point, width: number) => void,
) {
  if (from === to) {
    draw(a, b, Math.max(0.5, width * to));
    return;
  }
  // Bound the radius change in each capsule while retaining a continuous stroke.
  const steps = Math.max(1, Math.ceil((Math.abs(to - from) * width) / 2));
  let start = a;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const end = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    const pressure = from + (to - from) * ((i - 0.5) / steps);
    draw(start, end, Math.max(0.5, width * pressure));
    start = end;
  }
  draw(b, b, Math.max(0.5, width * to));
}
