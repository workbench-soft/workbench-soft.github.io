export function showInpaintPopover(dialog, handle, anchor) {
  const place = (x, y) => {
    const box = dialog.getBoundingClientRect();
    dialog.style.left = Math.max(8, Math.min(window.innerWidth - box.width - 8, x)) + 'px';
    dialog.style.top = Math.max(8, Math.min(window.innerHeight - box.height - 8, y)) + 'px';
  };
  dialog.classList.add('inpaint-floating');
  dialog.show();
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
  window.addEventListener('resize', resize);
  dialog.addEventListener(
    'close',
    () => {
      handle.removeEventListener('pointerdown', down);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('lostpointercapture', end);
      window.removeEventListener('resize', resize);
      dialog.classList.remove('inpaint-floating');
      dialog.style.removeProperty('left');
      dialog.style.removeProperty('top');
    },
    { once: true },
  );
}
