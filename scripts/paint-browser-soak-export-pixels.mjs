import assert from 'node:assert/strict';

export async function checkExportPixels(page, png, rows) {
  const samples = await page.evaluate(
    async ({ data, rows }) => {
      const bytes = Uint8Array.from(atob(data), (character) => character.charCodeAt(0));
      const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const sample = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
      try {
        const context = sample.getContext('2d');
        const pixel = (x, y) => {
          context.clearRect(0, 0, 1, 1);
          context.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data];
        };
        return {
          width: image.width,
          height: image.height,
          rows: rows.map((y) => [pixel(1500, y), pixel(1200, y)]),
        };
      } finally {
        image.close();
        sample.width = sample.height = 0;
      }
    },
    { data: png.toString('base64'), rows },
  );
  assert.equal(samples.width, 4000);
  assert.equal(samples.height, 2000);
  assert.deepEqual(
    samples.rows,
    rows.map(() => [
      [0, 0, 0, 255],
      [255, 255, 255, 255],
    ]),
  );
}
