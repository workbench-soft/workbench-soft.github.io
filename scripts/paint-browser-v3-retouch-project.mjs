import { openCombinedProject } from './paint-browser-combined-project.mjs';

export const retouchLayers = { target: 'Retouch target', locked: 'Locked base' };

// The target layer is clear below row 52, so a stroke on the locked base would show there.
export async function openV3RetouchProject(page) {
  const project = await page.evaluate(({ target, locked }) => {
    const width = 96;
    const height = 64;
    const raster = (rows) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const context = canvas.getContext('2d');
      const image = context.createImageData(width, rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < width; x++) {
          const grain = ((x * 7 + y * 13) % 5) * 3 - 6;
          image.data.set([170 + grain, 130 + grain, 108 + grain, 255], (y * width + x) * 4);
        }
      }
      context.putImageData(image, 0, 0);
      return { canvas, context };
    };
    const base = raster(height);
    base.context.fillStyle = '#473329';
    base.context.fillRect(29, 57, 3, 3);
    const top = raster(52);
    top.context.fillStyle = '#473329';
    for (const [x, y] of [
      [30, 24],
      [70, 24],
      [30, 42],
    ])
      top.context.fillRect(x - 1, y - 1, 3, 3);
    const layer = { visible: true, opacity: 1, blend: 'source-over' };
    return {
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: 1,
      layers: [
        { ...layer, name: locked, locked: true, png: base.canvas.toDataURL() },
        { ...layer, name: target, locked: false, png: top.canvas.toDataURL() },
      ],
    };
  }, retouchLayers);
  await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
}
