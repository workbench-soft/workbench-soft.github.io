// Runs in the page before its own scripts. Marks the native editor, then the React controls.
export function observePublishedStartup() {
  const timing = { longTaskMs: 0 };
  window.paintStartup = timing;
  performance.setResourceTimingBufferSize(2000);
  const watch = (type, read) =>
    new PerformanceObserver((list) => list.getEntries().forEach(read)).observe({ type, buffered: true });
  watch('paint', (entry) => {
    if (entry.name === 'first-contentful-paint') timing.firstPaintMs = entry.startTime;
  });
  watch('largest-contentful-paint', (entry) => (timing.largestPaintMs = entry.startTime));
  watch('longtask', (entry) => (timing.longTaskMs += Math.max(0, entry.duration - 50)));
  const has = (selector) => document.querySelector(selector) !== null;
  const check = () => {
    if (!timing.editorMs && has('#layerList .layer-row') && document.querySelector('#image')?.width)
      timing.editorMs = performance.now();
    // The last React parts: the tool palette, the side panel, its layers and the correction port.
    if (
      has('[data-tool="brush"][data-paint-react]') &&
      has('aside[data-paint-shell="properties"][data-paint-react]') &&
      has('#layerList[data-paint-react] .layer-row') &&
      has('#colorCorrection:not(:disabled)')
    )
      timing.reactMs = performance.now();
    else requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}

// Files that finished before the React controls were ready. Later ones are background loads.
export function readStartupFiles() {
  const needed = performance
    .getEntriesByType('resource')
    .filter((entry) => entry.responseEnd <= window.paintStartup.reactMs);
  const urls = needed.map((entry) => new URL(entry.name));
  return urls.filter((url) => url.origin === location.origin).map((url) => url.pathname);
}
