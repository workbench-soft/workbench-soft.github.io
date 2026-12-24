export function p95(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
}

/** Runs before the editor, which keeps its first requestAnimationFrame reference. */
export function hookFrames() {
  const requestFrame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) =>
    requestFrame((time) => (window.runFrame ? window.runFrame(callback, time) : callback(time)));
}

/** Runs in the page. Counts raster access in the stroke handlers and frames, and times both.
 * Autosave reads full-width strips in its own tasks, so they do not count. */
export function observeRetouchStrokes() {
  const viewport = document.querySelector('#viewport');
  const prototype = CanvasRenderingContext2D.prototype;
  const get = prototype.getImageData;
  const put = prototype.putImageData;
  const empty = () => ({ reads: [], writes: [], down: [], move: [], up: [], frames: [] });
  let log = empty();
  let active = false;
  let working = false;
  prototype.getImageData = function (x, y, w, h, ...options) {
    if (working) log.reads.push(w * h);
    return get.call(this, x, y, w, h, ...options);
  };
  prototype.putImageData = function (data, ...args) {
    if (working) log.writes.push(data.width * data.height);
    return put.call(this, data, ...args);
  };
  window.runFrame = (callback, time) => {
    const start = performance.now();
    working = active;
    try {
      callback(time);
    } finally {
      working = false;
    }
    if (active) log.frames.push(performance.now() - start);
  };
  for (const [name, key] of [
    ['pointerdown', 'down'],
    ['pointermove', 'move'],
    ['pointerup', 'up'],
  ]) {
    let start = 0;
    const begin = () => {
      active ||= key === 'down';
      working = active;
      start = performance.now();
    };
    const end = () => {
      if (active) log[key].push(performance.now() - start);
      working = false;
      active &&= key !== 'up';
    };
    viewport.addEventListener(name, begin, { capture: true });
    viewport.addEventListener(name, end);
  }
  window.retouchStrokes = {
    reset() {
      log = empty();
    },
    read: () => log,
  };
}
