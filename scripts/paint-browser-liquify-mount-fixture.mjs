export function installMountedFixture() {
  const host = document.querySelector('main');
  const source = document.createElement('canvas');
  const canvas = document.createElement('canvas');
  source.width = canvas.width = 800;
  source.height = canvas.height = 400;
  const original = source.getContext('2d', { willReadFrequently: true });
  const preview = canvas.getContext('2d', { willReadFrequently: true });
  const image = original.createImageData(source.width, source.height);
  for (let y = 0; y < source.height; y++) {
    for (let x = 0; x < source.width; x++) {
      image.data.set([x % 256, y % 256, (x + y) % 256, 255], (y * source.width + x) * 4);
    }
  }
  original.putImageData(image, 0, 0);
  preview.putImageData(image, 0, 0);
  const read = () => preview.getImageData(0, 0, canvas.width, canvas.height).data;
  const errors = [];
  const session = liquifyMount.createLiquifyRasterSession(original, preview);
  const binding = liquifyMount.mountLiquifyPreview(host, canvas, {
    enabled: () => true,
    brush: () => ({ mode: 'push', size: 64, strength: 0.8, feather: 0.5 }),
    stroke: session.stroke,
    onError: (error) => errors.push(String(error)),
  });
  let finished = image.data;
  const equal = (a, b) => a.length === b.length && a.every((value, i) => value === b[i]);
  window.mountedFixture = {
    host,
    canvas,
    binding,
    errors,
    matchesOriginal: () => equal(read(), image.data),
    remember: () => (finished = read()),
    matchesFinished: () => equal(read(), finished),
  };
}
