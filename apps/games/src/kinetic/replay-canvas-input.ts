import type { ReplayRenderer } from './replay-renderer.ts';

const moves: Record<string, [number, number]> = {
  ArrowLeft: [40, 0],
  ArrowRight: [-40, 0],
  ArrowUp: [0, 40],
  ArrowDown: [0, -40],
};
export function replayCanvasKey(event: KeyboardEvent, renderer?: ReplayRenderer) {
  if (!renderer || event.altKey || event.metaKey || event.ctrlKey) return;
  if (moves[event.key]) renderer.pan(...moves[event.key]);
  else if (event.key === '+' || event.key === '=') renderer.zoom(1.25);
  else if (event.key === '-') renderer.zoom(0.8);
  else if (event.key.toLowerCase() === 'f') renderer.fit();
  else return;
  event.preventDefault();
  event.stopPropagation();
}
export function bindReplayPan(canvas: HTMLCanvasElement, renderer: ReplayRenderer) {
  let pointer: { id: number; x: number; y: number } | undefined;
  const down = (event: PointerEvent) => {
    if (pointer || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointer?.id) return;
    renderer.pan(event.clientX - pointer.x, event.clientY - pointer.y);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  };
  const up = () => {
    pointer = undefined;
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('lostpointercapture', up);
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
    canvas.removeEventListener('lostpointercapture', up);
  };
}
