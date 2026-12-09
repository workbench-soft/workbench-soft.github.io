// Generated from src/paint/engine/project-png-archive-read.ts. Do not edit directly.
import { readArchiveIdat } from './project-png-archive-chunks.js';
import { verifyIdatStream } from './png-crc.js';
export async function drawArchiveRaster(source, acquireCanvas) {
  if (typeof DecompressionStream !== 'function') return false;
  const idat = await readArchiveIdat(source);
  if (!idat) return false;
  const canvas = acquireCanvas();
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const stride = width * 4;
  const encoded = new Uint8Array(stride + 1);
  const decoded = new ImageData(width, Math.max(1, Math.floor(65_536 / width)));
  const reader = idat.data
    .stream()
    .pipeThrough(verifyIdatStream(idat.checksum))
    .pipeThrough(new DecompressionStream('deflate'))
    .getReader();
  let rowOffset = 0;
  let y = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      for (let offset = 0; offset < value.length;) {
        const length = Math.min(value.length - offset, encoded.length - rowOffset);
        encoded.set(value.subarray(offset, offset + length), rowOffset);
        offset += length;
        rowOffset += length;
        if (rowOffset !== encoded.length) continue;
        if (y >= height || encoded[0] !== 1) throw Error('Invalid archive PNG scanline.');
        const row = y % decoded.height;
        const start = row * stride;
        for (let byte = 0; byte < stride; byte++) {
          const left = byte < 4 ? 0 : decoded.data[start + byte - 4];
          decoded.data[start + byte] = (encoded[byte + 1] + left) & 255;
        }
        if (row === decoded.height - 1 || y === height - 1) ctx.putImageData(decoded, 0, y - row, 0, 0, width, row + 1);
        rowOffset = 0;
        y++;
      }
    }
    if (y !== height || rowOffset !== 0) throw Error('Incomplete archive PNG scanlines.');
    return true;
  } catch (error) {
    ctx.clearRect(0, 0, width, height);
    throw error;
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}
