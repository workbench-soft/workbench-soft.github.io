import assert from 'node:assert/strict';

// Compare RGB composited over white independently of alpha, including transparent regions.
export async function measureRealUpscale(page, reference, scale, exported) {
  return page.evaluate(
    async ({ reference, scale, exported }) => {
      const source = document.getElementById('image');
      const neural = new Image();
      neural.src = exported;
      await neural.decode();
      const w = source.width * scale;
      const h = source.height * scale;
      if (neural.naturalWidth !== w || neural.naturalHeight !== h) throw Error('Unexpected exported neural dimensions');
      const create = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
      const output = create();
      output.getContext('2d').drawImage(neural, 0, 0);
      const image = new Image();
      image.src = reference;
      await image.decode();
      const target = create();
      target.getContext('2d').drawImage(image, 0, 0, w, h);
      const baseline = create();
      baseline.getContext('2d').drawImage(source, 0, 0, w, h);
      const rgba = (canvas) => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const expected = rgba(target);
      const actual = rgba(output);
      const original = rgba(source);
      const compare = (data) => {
        let absolute = 0;
        let squared = 0;
        let min = 255;
        let max = 0;
        for (let i = 0; i < expected.length; i += 4) {
          for (let c = 0; c < 3; c++) {
            const a = (data[i + c] * data[i + 3] + 255 * (255 - data[i + 3])) / 255;
            const b = (expected[i + c] * expected[i + 3] + 255 * (255 - expected[i + 3])) / 255;
            absolute += Math.abs(a - b);
            squared += (a - b) ** 2;
            min = Math.min(min, a);
            max = Math.max(max, a);
          }
        }
        const count = (expected.length / 4) * 3;
        const rmse = Math.sqrt(squared / count);
        return { mae: absolute / count, rmse, psnr: rmse ? 20 * Math.log10(255 / rmse) : null, range: max - min };
      };
      const alpha = (x, y) => original[(y * source.width + x) * 4 + 3];
      // Clear and solid areas have to stay exact. Elsewhere the outline is compared with the original.
      const alphaError = { solid: 0, neural: 0, interpolation: 0 };
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const sx = Math.min(source.width - 1, Math.max(0, (x + 0.5) / scale - 0.5));
          const sy = Math.min(source.height - 1, Math.max(0, (y + 0.5) / scale - 0.5));
          const x0 = Math.floor(sx);
          const y0 = Math.floor(sy);
          const x1 = Math.min(x0 + 1, source.width - 1);
          const y1 = Math.min(y0 + 1, source.height - 1);
          const dx = sx - x0;
          const dy = sy - y0;
          const top = (1 - dx) * alpha(x0, y0) + dx * alpha(x1, y0);
          const bottom = (1 - dx) * alpha(x0, y1) + dx * alpha(x1, y1);
          const smooth = top * (1 - dy) + bottom * dy;
          const p = (y * w + x) * 4 + 3;
          if (smooth === 0 || smooth === 255)
            alphaError.solid = Math.max(alphaError.solid, Math.abs(actual[p] - smooth));
          alphaError.neural += Math.abs(actual[p] - expected[p]) / (w * h);
          alphaError.interpolation += Math.abs(smooth - expected[p]) / (w * h);
        }
      }
      const png = (canvas) => canvas.toDataURL('image/png');
      return {
        width: output.width,
        height: output.height,
        alphaError,
        neural: compare(actual),
        interpolation: compare(rgba(baseline)),
        images: { source: png(source), reference: png(target), interpolation: png(baseline) },
      };
    },
    { reference, scale, exported },
  );
}

export function assertRealUpscaleOutline({ solid, neural, interpolation }) {
  assert.equal(solid, 0, 'Clear and solid areas stay exact');
  assert.ok(neural <= interpolation, `The outline error ${neural} is at most that of interpolation, ${interpolation}`);
}
