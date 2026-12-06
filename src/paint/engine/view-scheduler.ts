export function createViewScheduler(
  request: (callback: () => void) => number,
  cancel: (frame: number) => void,
  paint: () => void,
) {
  let frame: number | null = null;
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
  return (width: number, height: number, zoom: number) => {
    const sizeChanged = renderedWidth !== width || renderedHeight !== height;
    const zoomChanged = sizeChanged || renderedZoom !== zoom;
    renderedWidth = width;
    renderedHeight = height;
    renderedZoom = zoom;
    return { sizeChanged, zoomChanged };
  };
}
