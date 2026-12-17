export function installSessionFixture() {
  const host = document.querySelector('main');
  const canvas = document.createElement('canvas');
  const source = document.createElement('canvas');
  canvas.width = source.width = 192;
  canvas.height = source.height = 96;
  const original = source.getContext('2d', { willReadFrequently: true });
  const preview = canvas.getContext('2d', { willReadFrequently: true });
  const image = original.createImageData(192, 96);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data.set([(i / 4) % 192, Math.floor(i / 768), (i / 4) % 255, 255], i);
  }
  original.putImageData(image, 0, 0);
  preview.putImageData(image, 0, 0);
  const raster = liquifySession.createLiquifyRasterSession(original, preview);
  let commits = 0;
  let reject = true;
  const transaction = liquifySession.createLiquifyLayerTransaction(raster, {
    assertCurrent() {},
    async commit(guard) {
      guard();
      if (reject) throw new Error('Retry publication');
      commits++;
    },
  });
  const session = {
    preview: canvas,
    get phase() {
      return transaction.phase;
    },
    stroke: transaction.stroke,
    setBefore: transaction.setBefore,
    apply: transaction.apply,
    cancel: transaction.cancel,
  };
  const binding = liquifySession.mountLiquifySession(host, session, changed);
  const commands = binding.commands;
  const before = document.querySelector('#before');
  const apply = document.querySelector('#apply');
  const mode = document.querySelector('#mode');
  const cancel = document.querySelector('#cancel');
  mode.value = commands.state.brush.mode;
  function changed() {
    const state = commands.state;
    before.disabled = mode.disabled = !state.canEdit;
    apply.disabled = !state.canApply;
    cancel.disabled = state.busy || state.phase === 'closed';
    before.setAttribute('aria-pressed', String(state.before));
  }
  mode.onchange = () => commands.setBrush({ ...commands.state.brush, mode: mode.value });
  before.onclick = () => commands.setBefore(!commands.state.before);
  apply.onclick = () => void commands.apply();
  cancel.onclick = () => commands.cancel();
  const read = () => preview.getImageData(0, 0, 192, 96).data;
  const equal = (a, b) => a.every((value, i) => value === b[i]);
  let finished = image.data;
  window.sessionFixture = {
    commands,
    canvas,
    matchesOriginal: () => equal(read(), image.data),
    remember: () => (finished = read()),
    matchesFinished: () => equal(read(), finished),
    allowCommit: () => (reject = false),
    get commits() {
      return commits;
    },
  };
  changed();
}
