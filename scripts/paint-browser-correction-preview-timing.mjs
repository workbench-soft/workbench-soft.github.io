// Runs in the page. Matches each painted preview to the input that asked for it.
export async function measureCorrectionPreview(canvas, { slider, separated, continuous, uncorrected }) {
  const context = canvas.getContext('2d');
  const put = context.putImageData;
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  const inputs = new Map();
  const inputTimes = [];
  const frames = [];
  let flashes = 0;
  let resolveFrame;
  context.putImageData = function (image, ...args) {
    put.call(this, image, ...args);
    const center = (Math.floor(image.height / 2) * image.width + Math.floor(image.width / 2)) * 4;
    const key = Array.from(image.data.subarray(center, center + 4)).join(',');
    // The After side starts at the divider, so its dirty rectangle has a left offset.
    if (args[2] > 0 && key === uncorrected) flashes++;
    const input = inputs.get(key);
    if (!input) return;
    inputs.delete(key);
    frames.push({ value: input.value, input: input.time, canvas: performance.now() });
    resolveFrame?.(key);
  };
  function send({ value, pixel }) {
    const time = performance.now();
    inputs.set(pixel.join(','), { value, time });
    inputTimes.push(time);
    setValue.call(slider, String(value));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function waitForFrame(target) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('No correction preview for exposure ' + target.value)), 5000);
      resolveFrame = (key) => {
        if (key !== target.pixel.join(',')) return;
        clearTimeout(timeout);
        resolveFrame = undefined;
        resolve();
      };
    });
  }
  async function idleRate(count) {
    const first = await new Promise(requestAnimationFrame);
    let last = first;
    for (let i = 0; i < count; i++) last = await new Promise(requestAnimationFrame);
    return (count * 1000) / (last - first);
  }
  try {
    const idleFps = await idleRate(60);
    for (const sample of separated) {
      const frame = waitForFrame(sample);
      send(sample);
      await frame;
    }
    const isolated = frames.splice(0);
    inputTimes.length = 0;
    inputs.clear();
    flashes = 0;
    const start = performance.now();
    for (const sample of continuous) {
      await new Promise(requestAnimationFrame);
      send(sample);
    }
    // The last value repeats an earlier sweep, so wait for its own paint.
    await waitForFrame(continuous.at(-1));
    return { idleFps, isolated, continuous: frames, inputTimes, start, flashes };
  } finally {
    context.putImageData = put;
  }
}
