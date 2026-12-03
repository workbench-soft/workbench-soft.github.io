import assert from 'node:assert/strict';

export async function verifyBlendModes(page) {
  const results = await page.evaluate(async () => {
    const { renderLayersToCanvas } = await import('/paint/modules/layer-compositor.js');
    const { layerBlends } = await import('/paint/modules/layer-commands.js');
    const { encodeExport } = await import('/paint/modules/export-image.js');
    const make = () => document.createElement('canvas');
    const canvas = () => Object.assign(make(), { width: 12, height: 10 });
    const pixels = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const compare = (a, b) => a.reduce((max, value, i) => Math.max(max, Math.abs(value - b[i])), 0);
    const premultiply = (data) => data.map((v, i) => (i % 4 === 3 ? v : Math.round((v * data[i - (i % 4) + 3]) / 255)));
    // Opaque and translucent backdrop, transparent holes, and a translucent top layer.
    const base = canvas();
    const bc = base.getContext('2d');
    bc.fillStyle = '#a04c70';
    bc.fillRect(0, 0, 6, 10);
    bc.fillStyle = 'rgba(20,140,220,0.6)';
    bc.fillRect(6, 0, 6, 8);
    const top = canvas();
    const tc = top.getContext('2d');
    const hidden = canvas();
    hidden.getContext('2d').fillRect(0, 0, 12, 10);
    const result = [];
    for (const { value: blend } of layerBlends) {
      tc.clearRect(0, 0, 12, 10);
      tc.fillStyle = 'rgba(230,180,30,0.8)';
      tc.fillRect(2, 2, 8, 6);
      const partial = canvas();
      const pc = partial.getContext('2d');
      const full = canvas();
      const fc = full.getContext('2d');
      const layers = [
        { canvas: base, visible: true, opacity: 1, blend: 'source-over' },
        { canvas: hidden, visible: false, opacity: 1, blend: 'source-over' },
        { canvas: top, visible: true, opacity: 0.65, blend },
      ];
      fc.globalCompositeOperation = blend;
      const supported = fc.globalCompositeOperation === blend;
      fc.globalCompositeOperation = 'source-over';
      renderLayersToCanvas(pc, partial, layers);
      const before = pixels(partial);
      // Change only this patch, then render it twice to detect alpha accumulation.
      const region = { x: 4, y: 3, w: 5, h: 4 };
      tc.clearRect(region.x, region.y, region.w, region.h);
      tc.fillStyle = 'rgba(70,210,180,0.4)';
      tc.fillRect(region.x, region.y, region.w, region.h);
      renderLayersToCanvas(pc, partial, layers, region);
      const first = pixels(partial);
      renderLayersToCanvas(pc, partial, layers, region);
      renderLayersToCanvas(fc, full, layers);
      const reference = canvas();
      const rc = reference.getContext('2d');
      rc.drawImage(base, 0, 0);
      rc.globalAlpha = 0.65;
      rc.globalCompositeOperation = blend;
      rc.drawImage(top, 0, 0);
      const blob = await encodeExport(
        partial,
        { w: 12, h: 10, mime: 'image/png', transparent: true, quality: 1 },
        make,
      );
      const bitmap = await createImageBitmap(blob);
      const decoded = canvas();
      decoded.getContext('2d').drawImage(bitmap, 0, 0);
      bitmap.close();
      const original = pixels(partial);
      const exported = pixels(decoded);
      const outside = (data) =>
        data.filter((_, i) => {
          const x = Math.floor(i / 4) % 12;
          const y = Math.floor(i / 48);
          return x < region.x || x >= region.x + region.w || y < region.y || y >= region.y + region.h;
        });
      result.push({
        blend,
        supported,
        repeatedError: compare(original, first),
        outsideError: compare(outside(original), outside(before)),
        partialError: compare(premultiply(original), premultiply(pixels(full))),
        referenceError: compare(pixels(full), pixels(reference)),
        exportError: compare(premultiply(original), premultiply(exported)),
      });
    }
    return result;
  });
  assert.equal(results.length, 16);
  console.log('Blend pixel errors:', JSON.stringify(results));
  for (const { blend, supported, partialError, referenceError, exportError, repeatedError, outsideError } of results) {
    assert.ok(supported, blend + ': browser supports composite operation');
    assert.equal(repeatedError, 0, blend + ': repeated preview is bit-identical');
    assert.equal(outsideError, 0, blend + ': pixels outside dirty region are untouched');
    // Chromium uses different rounding paths for cropped and whole-image drawImage.
    assert.ok(partialError <= 1, blend + ': dirty and full premultiplied pixels match within one unit');
    assert.equal(referenceError, 0, blend + ': matches direct canvas composition');
    assert.ok(exportError <= 1, blend + ': transparent PNG preserves premultiplied pixels');
  }
  console.log('All 16 blend modes: dirty/full/reference composition and transparent PNG parity');
}
