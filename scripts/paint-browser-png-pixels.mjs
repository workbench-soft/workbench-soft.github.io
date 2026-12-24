import assert from 'node:assert/strict';

export async function pngDigest(page, png) {
  return page.evaluate(async (source) => {
    const bitmap = await createImageBitmap(await (await fetch(source)).blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const bytes = new Uint8Array(
      await crypto.subtle.digest('SHA-256', context.getImageData(0, 0, canvas.width, canvas.height).data),
    );
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }, png);
}

/** Paint writes its own PNG bytes, so a file is compared with a browser PNG by pixels. */
export async function assertSamePng(page, actual, expected, message = 'the layer keeps its pixels') {
  assert.equal(await pngDigest(page, actual), await pngDigest(page, expected), message);
}
