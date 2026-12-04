type PointerCallbacks = {
  move: (event: PointerEvent) => void;
  end: (event: PointerEvent) => void;
  cancel: () => void;
};

export function trackPanelPointer(event: PointerEvent, callbacks: PointerCallbacks): () => void {
  const target = event.currentTarget;
  if (!(target instanceof HTMLElement)) {
    callbacks.cancel();
    return () => {};
  }
  const id = event.pointerId;
  let active = true;
  const cleanup = () => {
    active = false;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', lost);
    window.removeEventListener('keydown', key, true);
    window.removeEventListener('blur', cancel);
    target.removeEventListener('lostpointercapture', lost);
    if (target.hasPointerCapture(id)) target.releasePointerCapture(id);
  };
  function cancel() {
    if (!active) return;
    cleanup();
    callbacks.cancel();
  }
  function move(next: PointerEvent) {
    if (active && next.pointerId === id) callbacks.move(next);
  }
  function end(next: PointerEvent) {
    if (!active || next.pointerId !== id) return;
    cleanup();
    callbacks.end(next);
  }
  function lost(next: PointerEvent) {
    if (next.pointerId === id) cancel();
  }
  function key(next: KeyboardEvent) {
    if (next.key !== 'Escape') return;
    next.preventDefault();
    next.stopPropagation();
    cancel();
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', lost);
  window.addEventListener('keydown', key, true);
  window.addEventListener('blur', cancel);
  target.addEventListener('lostpointercapture', lost);
  try {
    target.setPointerCapture(id);
  } catch {
    cancel();
  }
  return cancel;
}
