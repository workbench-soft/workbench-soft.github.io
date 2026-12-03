type MotionOptions = {
  request: (callback: (time: number) => void) => number;
  cancel: (frame: number) => void;
  now: () => number;
  move: (x: number, y: number) => { x: number; y: number };
  reduced: () => boolean;
};

// Coordinates and velocities are CSS pixels and pixels per millisecond.
export function createViewportMotion({ request, cancel, now, move, reduced }: MotionOptions) {
  let frame: number | null = null;
  let last = 0;
  let vx = 0;
  let vy = 0;
  let dx = 0;
  let dy = 0;
  let sample = 0;
  let mode: 'wheel' | 'coast' | null = null;

  function stop() {
    const wasAnimating = frame !== null;
    if (frame !== null) cancel(frame);
    frame = null;
    mode = null;
    vx = vy = dx = dy = 0;
    sample = 0;
    return wasAnimating;
  }
  function queue() {
    if (frame !== null) return;
    last = now();
    frame = request(tick);
  }
  function tick(time: number) {
    frame = null;
    const dt = Math.max(1, Math.min(40, time - last));
    last = time;
    if (reduced()) {
      if (mode === 'wheel') move(dx, dy);
      stop();
      return;
    }
    if (mode === 'wheel') {
      const factor = 1 - Math.exp(-dt / 45);
      const x = Math.abs(dx) < 0.5 ? dx : dx * factor;
      const y = Math.abs(dy) < 0.5 ? dy : dy * factor;
      const actual = move(x, y);
      dx = Math.abs(actual.x - x) > 0.01 ? 0 : dx - x;
      dy = Math.abs(actual.y - y) > 0.01 ? 0 : dy - y;
      if (!dx && !dy) return stop();
    } else if (mode === 'coast') {
      const decay = Math.exp(-dt / 85);
      const x = vx * 85 * (1 - decay);
      const y = vy * 85 * (1 - decay);
      const actual = move(x, y);
      vx = Math.abs(actual.x - x) > 0.01 ? 0 : vx * decay;
      vy = Math.abs(actual.y - y) > 0.01 ? 0 : vy * decay;
      if (Math.hypot(vx, vy) < 0.035) return stop();
    } else return;
    frame = request(tick);
  }
  function scroll(x: number, y: number) {
    if (mode !== 'wheel') stop();
    if (reduced()) {
      move(dx + x, dy + y);
      stop();
      return;
    }
    mode = 'wheel';
    // Opposite input should respond immediately, not fight queued momentum.
    dx = x && Math.sign(x) !== Math.sign(dx) ? x : dx + x;
    dy = y && Math.sign(y) !== Math.sign(dy) ? y : dy + y;
    queue();
  }
  function begin() {
    stop();
    sample = now();
  }
  function drag(x: number, y: number) {
    const time = now();
    const elapsed = time - sample;
    if (elapsed > 85) vx = vy = 0;
    const dt = Math.max(8, Math.min(40, elapsed));
    const actual = move(x, y);
    if (!x && !y) return;
    const weight = 1 - Math.exp(-dt / 28);
    const limit = (v: number) => Math.max(-2.5, Math.min(2.5, v));
    if (actual.x !== 0 && Math.sign(actual.x) !== Math.sign(vx)) vx = 0;
    if (actual.y !== 0 && Math.sign(actual.y) !== Math.sign(vy)) vy = 0;
    vx = Math.abs(actual.x - x) > 0.01 ? 0 : limit(vx + (actual.x / dt - vx) * weight);
    vy = Math.abs(actual.y - y) > 0.01 ? 0 : limit(vy + (actual.y / dt - vy) * weight);
    sample = time;
  }
  function release() {
    if (reduced() || now() - sample > 85 || Math.hypot(vx, vy) < 0.12) return stop();
    mode = 'coast';
    queue();
  }
  return { stop, scroll, begin, drag, release };
}
