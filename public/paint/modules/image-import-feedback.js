// Generated from src/paint/engine/image-import-feedback.ts. Do not edit directly.
let active = false;

export function beginImageImportFeedback(root = globalThis.document) {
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
}

export async function waitForImportPaint() {
  if (globalThis.document?.visibilityState !== 'visible' || typeof requestAnimationFrame !== 'function') return;
  await new Promise((resolve) => {
    const frame = requestAnimationFrame(() => {
      clearTimeout(fallback);
      setTimeout(resolve, 0);
    });
    const fallback = setTimeout(() => {
      cancelAnimationFrame(frame);
      resolve();
    }, 100);
  });
}
