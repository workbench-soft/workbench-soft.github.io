/** Structure (SSIM on brightness, 1 is equal) and the share of fine detail, both against the original. */
export function compareUpscale(page, { reference, neural, interpolation }) {
  return page.evaluate(
    async ({ reference, neural, interpolation }) => {
      const read = async (url) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        const { width, height } = image;
        const canvas = Object.assign(document.createElement('canvas'), { width, height });
        const context = canvas.getContext('2d');
        context.fillStyle = '#fff';
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, width, height);
        const luma = new Float32Array(width * height);
        for (let p = 0; p < luma.length; p++)
          luma[p] = data[p * 4] * 0.2126 + data[p * 4 + 1] * 0.7152 + data[p * 4 + 2] * 0.0722;
        return { width, height, luma };
      };
      const original = await read(reference);
      const { width, height } = original;
      const windowOf = (a, b, x, y) => {
        const sum = { a: 0, b: 0, aa: 0, bb: 0, ab: 0 };
        for (let dy = 0; dy < 8; dy++)
          for (let dx = 0; dx < 8; dx++) {
            const p = (y + dy) * width + x + dx;
            sum.a += a[p] / 64;
            sum.b += b[p] / 64;
            sum.aa += a[p] ** 2 / 64;
            sum.bb += b[p] ** 2 / 64;
            sum.ab += (a[p] * b[p]) / 64;
          }
        const spread = sum.aa - sum.a ** 2 + (sum.bb - sum.b ** 2);
        const shared = sum.ab - sum.a * sum.b;
        const light = (2 * sum.a * sum.b + 6.5025) / (sum.a ** 2 + sum.b ** 2 + 6.5025);
        return (light * (2 * shared + 58.5225)) / (spread + 58.5225);
      };
      const structure = ({ luma }) => {
        let total = 0;
        let count = 0;
        for (let y = 0; y + 8 <= height; y += 4)
          for (let x = 0; x + 8 <= width; x += 4) {
            total += windowOf(original.luma, luma, x, y);
            count++;
          }
        return total / count;
      };
      const detail = ({ luma }) => {
        let total = 0;
        for (let p = 0; p < luma.length - width; p++)
          total += Math.abs(luma[p] - luma[p + width]) + (p % width ? Math.abs(luma[p] - luma[p - 1]) : 0);
        return total;
      };
      const results = {};
      for (const [name, url] of Object.entries({ neural, interpolation })) {
        const picture = await read(url);
        results[name] = { structure: structure(picture), detail: detail(picture) / detail(original) };
      }
      return results;
    },
    { reference, neural, interpolation },
  );
}
