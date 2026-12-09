import assert from 'node:assert/strict';
import { crc32, inflateSync } from 'node:zlib';

// Inspect authored PNG samples without a browser premultiplying them on decode.
export function readPngRgba(png) {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const stride = width * 4;
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR');
  assert.deepEqual([...png.subarray(24, 29)], [8, 6, 0, 0, 0], 'noninterlaced 8-bit RGBA');
  assert.equal(png.readUInt32BE(33), 1, 'standard sRGB chunk length');
  assert.equal(png.toString('ascii', 37, 41), 'sRGB');
  assert.equal(png[41], 1, 'relative colorimetric rendering intent');
  const compressed = [];
  for (let start = 8; start + 12 <= png.length;) {
    const size = png.readUInt32BE(start);
    const end = start + 8 + size;
    assert.ok(end + 4 <= png.length);
    assert.equal(crc32(png.subarray(start + 4, end)), png.readUInt32BE(end));
    if (png.toString('ascii', start + 4, start + 8) === 'IDAT') compressed.push(png.subarray(start + 8, end));
    start = end + 4;
  }
  const rows = inflateSync(Buffer.concat(compressed));
  assert.equal(rows.length, height * (stride + 1));
  const pixels = [];
  for (let row = 0; row < height; row++) {
    const start = row * (stride + 1);
    const filter = rows[start];
    assert.ok(filter === 0 || filter === 1, 'PNG None or Sub filter');
    for (let byte = 0; byte < stride; byte++) {
      const left = filter === 1 && byte >= 4 ? pixels[pixels.length - 4] : 0;
      pixels.push((rows[start + 1 + byte] + left) & 255);
    }
  }
  return pixels;
}
