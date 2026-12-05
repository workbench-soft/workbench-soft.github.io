// Deterministic inference asset. The browser still runs the shipped worker and tiling code.
const base = new URL('./upscale-resources-fixture/', self.location.href);
const worker = crypto.randomUUID();
const pending = [];
let sessions = 0;
let inputs = 0;
let outputs = 0;

function report(type, details = {}) {
  const request = fetch(new URL('event', base), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, worker, inputs, outputs, ...details }),
  }).then((response) => {
    if (!response.ok) throw new Error('Resource fixture observation failed.');
  });
  pending.push(request);
  return request;
}

export const env = { wasm: {} };

export class Tensor {
  constructor(type, data, dims) {
    this.type = type;
    this.data = data;
    this.dims = dims;
    this.disposed = false;
    inputs++;
    void report('input-create', { bytes: data.byteLength });
  }
  dispose() {
    if (this.disposed) throw new Error('Input tensor disposed twice.');
    this.disposed = true;
    inputs--;
    void report('input-dispose');
  }
}

function prediction(input, malformed) {
  const [, , height, width] = input.dims;
  const w = malformed ? 1 : width * 4;
  const h = malformed ? 1 : height * 4;
  const data = new Float32Array(w * h * 3);
  for (let channel = 0; channel < 3; channel++)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        data[channel * w * h + y * w + x] =
          input.data[channel * width * height + Math.floor(y / 4) * width + Math.floor(x / 4)];
  outputs++;
  void report('output-create', { bytes: data.byteLength });
  let disposed = false;
  return {
    data,
    dims: [1, 3, h, w],
    dispose() {
      if (disposed) throw new Error('Output tensor disposed twice.');
      disposed = true;
      outputs--;
      void report('output-dispose');
    },
  };
}

export const InferenceSession = {
  async create(_bytes, options) {
    const config = await (await fetch(new URL('config', base))).json();
    const id = worker + ':' + ++sessions;
    await report('session-create', { id, provider: options.executionProviders[0] });
    return {
      async run({ input }) {
        await report('run', { id });
        if (config.mode === 'hold') await fetch(new URL('hold', base));
        if (config.mode === 'fail') throw new Error('Synthetic inference exhaustion.');
        return { output: prediction(input, config.mode === 'malformed') };
      },
      async release() {
        await Promise.all(pending);
        await report('session-release', { id });
        if (config.holdRelease) await fetch(new URL('release', base));
      },
    };
  },
};
