import { workbenchNoticeCopy } from './workbench-notice-copy.ts';
import type { EditorState } from './state.ts';
import { unproject } from './camera.ts';
import { cancelPointers } from './pointer-edit.ts';
import { fitCamera, sceneBounds, resizeCamera, manualZoomScale } from './viewport-fit.ts';
import { workbenchBounds } from './workbench-bounds.ts';
import { bindViewStorage, restoreView } from './view-storage.ts';
import { updatePlacement } from './placement-ui.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';

export function fit(s: EditorState, selection = false) {
  const bounds = workbenchBounds(s, selection);
  if (!bounds) return false;
  const view = fitCamera(bounds, s.width, s.height);
  Object.assign(s, { scale: view.scale, ox: view.ox, oy: view.oy, velocity: { x: 0, y: 0 } });
  s.invalidate();
  return view.limited;
}

export function resetView(s: EditorState) {
  s.yaw = 0.32;
  s.pitch = 0.38;
  s.roll = 0;
  const view = fitCamera(sceneBounds([], [], s.orbit ? s : undefined), s.width, s.height, 1);
  Object.assign(s, { scale: view.scale, ox: view.ox, oy: view.oy, velocity: { x: 0, y: 0 } });
  s.invalidate();
}

export function zoom(s: EditorState, amount: number, x = s.width / 2, y = s.height / 2) {
  const next = manualZoomScale(s.scale, amount);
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
  const p = unproject(x - 480, y - 310, s.yaw, s.pitch, s.roll);
  return { x: p.x + 480, y: p.y + 310 };
}
export function hit(s: EditorState, x: number, y: number) {
  return [...s.current.values()].toReversed().find((p) => {
    const d = shapedSpec(p);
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
  bindViewStorage(s);
  let initial = true;
  new ResizeObserver(() => {
    const width = Math.max(1, s.board.clientWidth);
    const height = Math.max(1, s.board.clientHeight);
    if (!initial && (width !== s.width || height !== s.height)) cancelPointers(s, workbenchNoticeCopy().moveResized);
    Object.assign(s, resizeCamera(s, width, height), { width, height });
    const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(6_000_000 / (s.width * s.height)));
    s.board.width = Math.round(s.width * dpr);
    s.board.height = Math.round(s.height * dpr);
    if (initial) {
      initial = false;
      resetView(s);
      restoreView(s);
    }
    if (s.placement) updatePlacement(s);
    s.invalidate();
  }).observe(s.board);
}
