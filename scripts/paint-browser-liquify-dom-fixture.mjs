export function installFixture() {
  const canvas = document.querySelector('canvas');
  const calls = [];
  const navigation = [];
  const errors = [];
  let pointerId;
  let leaked = 0;
  canvas.addEventListener('pointerdown', (event) => (pointerId = event.pointerId), true);
  document.addEventListener('pointerup', () => leaked++);
  const binding = liquifyDom.bindLiquifyPreviewDom(canvas, {
    geometry: () => ({ ...canvas.getBoundingClientRect().toJSON(), imageWidth: 192, imageHeight: 96 }),
    enabled: () => true,
    brush: () => ({ mode: 'push', size: 32, strength: 0.7, feather: 0.5 }),
    stroke: {
      begin: (point) => calls.push(['begin', point, canvas.hasPointerCapture(pointerId)]),
      move: (point) => calls.push(['move', point]),
      finish: () => calls.push(['finish']),
      discard: () => calls.push(['discard']),
    },
    navigate: (points) => navigation.push(points),
    onError: (error) => errors.push(String(error)),
  });
  window.fixture = {
    binding,
    calls,
    navigation,
    errors,
    canvas,
    get pointerId() {
      return pointerId;
    },
    get leaked() {
      return leaked;
    },
  };
}
