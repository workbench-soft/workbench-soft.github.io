// Runs in Chromium against the same generated raster adapter as the editor.
export async function openLiquifySoak() {
  const { createLiquifyRasterSession } = await import('/paint/modules/liquify-raster-session.js');
  const width = 4000;
  const height = 2000;
  function makeRaster() {
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    return canvas.getContext('2d', { willReadFrequently: true });
  }
  const source = makeRaster();
  const preview = makeRaster();
  const mask = makeRaster();
  source.fillStyle = '#263a62';
  source.fillRect(0, 0, width, height);
  source.fillStyle = '#de8260';
  for (let x = 0; x < width; x += 32) source.fillRect(x, 0, 16, height);
  preview.drawImage(source.canvas, 0, 0);
  mask.fillStyle = 'rgba(0, 0, 0, 0.5)';
  mask.fillRect(0, 0, width / 2, height);

  const stats = () => ({ count: 0, maxSide: 0, maxPixels: 0 });
  const reads = { source: stats(), mask: stats() };
  const writes = stats();
  const allocations = stats();
  function record(stats, w, h) {
    stats.count++;
    stats.maxSide = Math.max(stats.maxSide, w, h);
    stats.maxPixels = Math.max(stats.maxPixels, w * h);
  }
  const observeRead = (context, stats) => ({
    canvas: context.canvas,
    getImageData(x, y, w, h) {
      record(stats, w, h);
      return context.getImageData(x, y, w, h);
    },
  });
  const session = createLiquifyRasterSession(
    observeRead(source, reads.source),
    {
      canvas: preview.canvas,
      createImageData(w, h) {
        record(allocations, w, h);
        return preview.createImageData(w, h);
      },
      putImageData(image, x, y) {
        record(writes, image.width, image.height);
        preview.putImageData(image, x, y);
      },
    },
    observeRead(mask, reads.mask),
  );
  const sample = (raster, x, y) => raster.getImageData(x, y, 160, 120).data;
  window.liquifySoak = {
    reads,
    writes,
    allocations,
    session,
    matchesSource(x, y) {
      const original = sample(source, x, y);
      return sample(preview, x, y).every((value, i) => value === original[i]);
    },
    dispose() {
      for (const { canvas } of [source, preview, mask]) canvas.width = canvas.height = 0;
      delete window.liquifySoak;
    },
  };
}
