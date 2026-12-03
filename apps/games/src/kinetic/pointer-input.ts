import type { EditorState } from './state.ts';
import { locked } from '../shared/machine-levels.ts';
import { releaseVelocity } from './camera.ts';
import { world, hit, zoom } from './viewport.ts';
import { place, connectPart } from './actions.ts';
import { inspector } from './inspector.ts';
import { bindPointerMove } from './pointer-move.ts';
import { bindLibraryDrop } from './library-drop-input.ts';

export function finish(s: EditorState, commit: boolean) {
  if (s.drag) {
    const part = s.current.get(s.drag.id);
    const base = s.design.parts.find((p) => p.id === part?.id);
    if (part && base && commit && (part.x !== s.drag.x || part.y !== s.drag.y))
      s.send({ t: 'edit', base, part: { id: part.id, kind: part.kind, x: part.x, y: part.y, a: part.a } });
    if (part && !commit) Object.assign(part, { x: s.drag.x, y: s.drag.y });
  }
  if (s.turning && commit && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    s.velocity = releaseVelocity(s.samples, performance.now());
  s.drag = null;
  s.pan = null;
  s.turning = null;
  s.invalidate();
}
function endPointer(s: EditorState, e: PointerEvent, commit: boolean) {
  if (e.pointerId !== s.activePointer) return;
  s.activePointer = null;
  finish(s, commit);
}

export function bindPointers(s: EditorState) {
  s.board.addEventListener('pointerdown', (e) => {
    if (s.activePointer !== null) return;
    s.activePointer = e.pointerId;
    s.velocity = { x: 0, y: 0 };
    s.board.focus();
    s.board.setPointerCapture(e.pointerId);
    if (s.orbit && (s.tool === 'pan' || e.button === 2 || e.shiftKey)) {
      s.turning = { x: e.clientX, y: e.clientY, yaw: s.yaw, pitch: s.pitch };
      s.samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
      return;
    }
    if (s.tool === 'pan' || e.button === 1 || e.button === 2) {
      s.pan = { x: e.clientX - s.ox, y: e.clientY - s.oy };
      return;
    }
    if (s.running || !s.connected) return;
    const p = world(s, e);
    if (s.placement) {
      place(s, p.x, p.y);
      return;
    }
    const item = hit(s, p.x, p.y);
    if (s.tool === 'link') {
      if (item) connectPart(s, item.id);
      return;
    }
    s.selected = item?.id ?? '';
    if (item && !locked(item.id) && s.member?.role !== 'viewer')
      s.drag = { id: item.id, x: item.x, y: item.y, startX: p.x, startY: p.y };
    inspector(s);
  });
  s.board.addEventListener('pointerup', (e) => endPointer(s, e, true));
  s.board.addEventListener('pointercancel', (e) => endPointer(s, e, false));
  s.board.addEventListener('lostpointercapture', (e) => endPointer(s, e, false));
  s.board.addEventListener('contextmenu', (e) => e.preventDefault());
  s.board.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const r = s.board.getBoundingClientRect();
      zoom(s, Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false },
  );
  s.board.addEventListener('pointerleave', () => {
    s.ghost = null;
    s.invalidate();
  });
  bindPointerMove(s);
  bindLibraryDrop(s);
}
