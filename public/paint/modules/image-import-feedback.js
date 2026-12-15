// Generated from src/paint/engine/image-import-feedback.ts. Do not edit directly.
let active = false;
export function beginImageImportFeedback(root) {
  if (active) return;
  active = true;
  const region = root?.getElementById('imageImportFeedback');
  const message = root?.getElementById('imageImportMessage');
  const progress = root?.getElementById('imageImportProgress');
  region?.setAttribute('data-loading', '');
  if (message) message.textContent = 'Opening image…';
  if (progress) progress.hidden = false;
  let finished = false;
  return () => {
    if (finished) return;
    finished = true;
    active = false;
    if (progress) progress.hidden = true;
    if (message) message.textContent = '';
    region?.removeAttribute('data-loading');
  };
};
export async function waitForImportPaint(ownerDocument) {
  const view = ownerDocument?.defaultView;
  if (ownerDocument?.visibilityState !== 'visible' || !view) return;
  await new Promise((resolve) => {
    let frame = 0;
    const fallback = view.setTimeout(() => {
      view.cancelAnimationFrame(frame);
      resolve();
    }, 100);
    frame = view.requestAnimationFrame(() => {
      view.clearTimeout(fallback);
      view.setTimeout(resolve, 0);
    });
  });
}
