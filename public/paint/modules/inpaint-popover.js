// Generated from src/paint/engine/inpaint-popover.ts. Do not edit directly.
export function attachInpaintDrag(dialog, handle, anchor) {
  const owner = dialog.ownerDocument;
  const ownerWindow = owner.defaultView;
  const root = owner.documentElement;
  const place = (x, y) => {
    const box = dialog.getBoundingClientRect();
    dialog.style.left = Math.max(8, Math.min((ownerWindow?.innerWidth ?? root.clientWidth) - box.width - 8, x)) + 'px';
    dialog.style.top =
      Math.max(8, Math.min((ownerWindow?.innerHeight ?? root.clientHeight) - box.height - 8, y)) + 'px';
  };
  place(anchor.x, anchor.y);
  let drag = null;
  const down = (event) => {
    if (event.button !== 0) return;
    const box = dialog.getBoundingClientRect();
    drag = { id: event.pointerId, x: event.clientX - box.left, y: event.clientY - box.top };
    handle.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  const move = (event) => {
    if (drag?.id === event.pointerId) place(event.clientX - drag.x, event.clientY - drag.y);
  };
  const end = () => {
    drag = null;
  };
  const resize = () => {
    const box = dialog.getBoundingClientRect();
    place(box.left, box.top);
  };
  handle.addEventListener('pointerdown', down);
  handle.addEventListener('pointermove', move);
  handle.addEventListener('lostpointercapture', end);
  ownerWindow?.addEventListener('resize', resize);
  return () => {
    handle.removeEventListener('pointerdown', down);
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('lostpointercapture', end);
    ownerWindow?.removeEventListener('resize', resize);
    dialog.style.removeProperty('left');
    dialog.style.removeProperty('top');
  };
}
export function showInpaintPopover(dialog, handle, anchor) {
  dialog.classList.add('inpaint-floating');
  dialog.show();
  const dispose = attachInpaintDrag(dialog, handle, anchor);
  dialog.addEventListener(
    'close',
    () => {
      dispose();
      dialog.classList.remove('inpaint-floating');
    },
    { once: true },
  );
}
