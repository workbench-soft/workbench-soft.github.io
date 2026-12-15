import assert from 'node:assert/strict';

export async function checkExportPixels(page, png, rows, size = { width: 4000, height: 2000 }) {
  const samples = await page.evaluate(
    async ({ data, rows, size }) => {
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
          rows: rows.map((y) => {
            const at = (x) => pixel(Math.floor((x * size.width) / 4000), Math.floor((y * size.height) / 2000));
            return [at(1500), at(1200)];
          }),
        };
      } finally {
        image.close();
        sample.width = sample.height = 0;
      }
    },
    { data: png.toString('base64'), rows, size },
  );
  assert.equal(samples.width, size.width);
  assert.equal(samples.height, size.height);
  assert.deepEqual(
    samples.rows,
    rows.map(() => [
      [0, 0, 0, 255],
      [255, 255, 255, 255],
    ]),
  );
}
