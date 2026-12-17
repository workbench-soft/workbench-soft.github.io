/** Let the browser draw a busy message before work that blocks the page. */
export function afterPaint() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}
