import type { EditorState } from './state.ts';
import { PARTS } from '../shared/machine.ts';
import { unproject } from './camera.ts';

export function fit(s: EditorState) {
  s.scale = Math.min(1, s.width / 960, s.height / 620);
  s.ox = (s.width - 960 * s.scale) / 2;
  s.oy = (s.height - 620 * s.scale) / 2;
  s.invalidate();
}

export function zoom(s: EditorState, amount: number, x = s.width / 2, y = s.height / 2) {
  const next = Math.max(0.15, Math.min(3, s.scale * amount));
  s.ox = x - ((x - s.ox) / s.scale) * next;
  s.oy = y - ((y - s.oy) / s.scale) * next;
  s.scale = next;
  s.invalidate();
}
export function world(s: EditorState, e: { clientX: number; clientY: number }) {
  const r = s.board.getBoundingClientRect();
  const x = (e.clientX - r.left - s.ox) / s.scale;
  const y = (e.clientY - r.top - s.oy) / s.scale;
  if (!s.orbit) return { x, y };
  const p = unproject(x - 480, y - 310, s.yaw, s.pitch);
  return { x: p.x + 480, y: p.y + 310 };
}
export function hit(s: EditorState, x: number, y: number) {
  return [...s.current.values()].toReversed().find((p) => {
    const d = PARTS[p.kind];
    const dx = x - p.x;
    const dy = y - p.y;
    const c = Math.cos(p.a);
    const sine = Math.sin(p.a);
    return d.round
      ? Math.hypot(dx, dy) < d.w / 2 + 5 / s.scale
      : Math.abs(dx * c + dy * sine) < d.w / 2 + 5 / s.scale && Math.abs(-dx * sine + dy * c) < d.h / 2 + 5 / s.scale;
  });
}

export function bindViewport(s: EditorState) {
  let initial = true;
  new ResizeObserver(() => {
    s.width = Math.max(1, s.board.clientWidth);
    s.height = Math.max(1, s.board.clientHeight);
    const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(6_000_000 / (s.width * s.height)));
    s.board.width = Math.round(s.width * dpr);
    s.board.height = Math.round(s.height * dpr);
    if (initial) {
      initial = false;
      fit(s);
    }
    s.invalidate();
  }).observe(s.board);
}
