import { createLiquifyPreviewInput } from './liquify-preview-input.js';

type TouchPoint = { pointerId: number; clientX: number; clientY: number };
type Ports = Omit<
  Parameters<typeof createLiquifyPreviewInput>[0],
  'capture' | 'release' | 'requestFrame' | 'cancelFrame'
> & {
  navigate(points: readonly TouchPoint[]): void;
};

export function bindLiquifyPreviewDom(canvas: HTMLCanvasElement, ports: Ports, surface: HTMLElement = canvas) {
  const document = canvas.ownerDocument,
    window = document.defaultView;
  if (!window) throw new Error('Liquify preview requires a window.');
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  const claimed = new Set<number>();
  const touches = new Map<number, TouchPoint>();
  let navigating = false;
  const input = createLiquifyPreviewInput({
    ...ports,
    capture: (id) => canvas.setPointerCapture(id),
    release: (id) => {
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    },
    requestFrame: (callback) => window.requestAnimationFrame(callback),
    cancelFrame: (frame) => window.cancelAnimationFrame(frame),
  });
  function updateTouch(event: PointerEvent) {
    touches.set(event.pointerId, { pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY });
  }
  function publishNavigation() {
    if (!navigating) return;
    if (!touches.size) navigating = false;
    ports.navigate([...touches.values()]);
  }
  const consume = (event: PointerEvent) => {
    event.stopPropagation();
    event.preventDefault();
  };
  function down(event: PointerEvent) {
    event.stopPropagation();
    const result = input.down(event);
    if (input.ownsPointer(event.pointerId)) {
      claimed.add(event.pointerId);
      if (event.pointerType === 'touch') updateTouch(event);
    }
    if (result === 'draw' || result === 'navigate') event.preventDefault();
    if (result === 'navigate') {
      navigating = true;
      publishNavigation();
    }
  }
  function move(event: PointerEvent) {
    if (!claimed.has(event.pointerId)) return;
    consume(event);
    if (touches.has(event.pointerId)) updateTouch(event);
    input.move(event);
    publishNavigation();
  }
  function end(event: PointerEvent) {
    if (!claimed.delete(event.pointerId)) return;
    consume(event);
    input.end(event, event.type === 'pointercancel');
    touches.delete(event.pointerId);
    publishNavigation();
  }
  function lost(event: PointerEvent) {
    input.lostCapture(event.pointerId);
    if (!input.ownsPointer(event.pointerId)) touches.delete(event.pointerId);
  }
  function reset() {
    input.reset();
    claimed.clear();
    touches.clear();
    publishNavigation();
  }
  surface.addEventListener('pointerdown', down, options);
  canvas.addEventListener('lostpointercapture', lost, options);
  document.addEventListener('pointermove', move, options);
  document.addEventListener('pointerup', end, options);
  document.addEventListener('pointercancel', end, options);
  // Capture also sees focus leaving any element inside the page.
  window.addEventListener('blur', (event) => event.target === window && reset(), options);
  document.addEventListener('visibilitychange', () => document.hidden && reset(), options);
  return {
    keyboard: input.keyboard,
    finish: input.finish,
    discard: input.discard,
    reset,
    dispose() {
      listeners.abort();
      reset();
    },
  };
}
