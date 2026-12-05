import { vi } from 'vitest';

export const validPNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

export function projectRasterFixture(recovery = false) {
  const png = recovery ? new Blob([Buffer.from(validPNG.split(',')[1]!, 'base64')], { type: 'image/png' }) : validPNG;
  const layer = { name: 'Layer', visible: true, locked: false, opacity: 1, blend: 'source-over', png };
  const project = { format: 'workbench-paint', version: 1, width: 1, height: 1, layers: [layer] };
  const newLayer = vi.fn(() => {
    throw Error('Rejected images must not allocate a layer.');
  });
  const options = {
    recovery,
    limits: { maxPixels: 8000000, maxLayers: 32, maxLayerPixels: 32000000 },
    blendModes: new Set(['source-over']),
    newLayer,
    cache: { restore: vi.fn() },
  };
  return { project, layer, options, newLayer };
}
