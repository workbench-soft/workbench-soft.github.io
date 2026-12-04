// Generated from src/paint/engine/stroke-pressure.ts. Do not edit directly.
// Pressure changes the footprint, not the gesture opacity. Mouse and touch keep their existing width.
export function strokePressure(kind, event, previous = 1) {
  if (!['brush', 'pencil', 'eraser'].includes(kind)) return 1;
  if (event.pointerType !== 'pen') return previous;
  if (!Number.isFinite(event.pressure) || event.type === 'pointerup') return previous;
  return Math.max(0.1, Math.min(1, event.pressure));
}

/**
 * @param {{x: number, y: number}} a
 * @param {{x: number, y: number}} b
 * @param {number} width
 * @param {number} from
 * @param {number} to
 * @param {(a: {x: number, y: number}, b: {x: number, y: number}, width: number) => void} draw
 */
export function pressureSegments(a, b, width, from, to, draw) {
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
