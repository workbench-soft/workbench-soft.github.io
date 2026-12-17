export async function measureCorrectionPreview(canvas, { slider, separated, continuous }) {
  const context = canvas.getContext('2d');
  const put = context.putImageData;
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  const inputs = new Map();
  const inputTimes = [];
  const frames = [];
  let resolveFrame;
  context.putImageData = function (image, ...args) {
    put.call(this, image, ...args);
    const center = Math.floor(image.width / 2) * 4;
    const pixel = Array.from(image.data.subarray(center, center + 4));
    const key = pixel.join(',');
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
  try {
    for (const sample of separated) {
      const frame = waitForFrame(sample);
      send(sample);
      await frame;
    }
    const isolated = frames.splice(0);
    inputTimes.length = 0;
    const start = performance.now();
    const final = waitForFrame(continuous.at(-1));
    for (const sample of continuous) {
      await new Promise(requestAnimationFrame);
      send(sample);
    }
    await final;
    return { isolated, continuous: frames, inputTimes, start, width: canvas.width, height: canvas.height };
  } finally {
    context.putImageData = put;
  }
}
