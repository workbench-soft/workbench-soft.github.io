// Generated from src/paint/engine/inpaint-transaction.ts. Do not edit directly.
export function createInpaintRequest(ports) {
  const controller = new AbortController();
  ports.set(controller);
  const current = () => ports.current() === controller && !controller.signal.aborted;
  return {
    signal: controller.signal,
    current,
    fail(error) {
      if (current()) ports.error(error instanceof Error ? error.message : 'AI generation failed.');
    },
    finish() {
      if (ports.current() === controller) {
        ports.set(null);
        ports.busy(false);
      }
    },
  };
}
export function assertInpaintTarget(before, current, samePixels) {
  if (
    !current.editable ||
    current.activeId !== before.activeId ||
    current.revision !== before.revision ||
    current.layers.length !== before.layers.length ||
    current.layers.some((item, i) => item !== before.layers[i]) ||
    current.width !== before.width ||
    current.height !== before.height ||
    !samePixels(current.pixels, before.pixels) ||
    !current.selected ||
    !samePixels(current.selection, before.selection)
  )
    throw new Error('The image or selection changed. Generate again.');
}
