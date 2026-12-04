// Generated from src/paint/engine/view-scheduler.ts. Do not edit directly.
export function createViewScheduler(request, cancel, paint) {
  let frame = null;
  const run = () => {
    frame = null;
    paint();
  };
  return {
    pending: () => frame !== null,
    schedule() {
      if (frame === null) frame = request(run);
    },
    flush() {
      if (frame !== null) cancel(frame);
      run();
    },
  };
}

export function createViewChanges() {
  let renderedWidth = 0;
  let renderedHeight = 0;
  let renderedZoom = 0;
  return (width, height, zoom) => {
    const sizeChanged = renderedWidth !== width || renderedHeight !== height;
    const zoomChanged = sizeChanged || renderedZoom !== zoom;
    renderedWidth = width;
    renderedHeight = height;
    renderedZoom = zoom;
    return { sizeChanged, zoomChanged };
  };
}
