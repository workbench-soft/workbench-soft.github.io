import { validRasterSize, standardRasterPixels, projectPngByteLimit } from './raster-limits.js';
import { readProjectRasterHeader, validateProjectRasterData } from './project-raster-envelope.js';
const bitDepths: Readonly<Record<number, readonly number[]>> = {
  0: [1, 2, 4, 8, 16],
  2: [8, 16],
  3: [1, 2, 4, 8],
  4: [8, 16],
  6: [8, 16],
};

// Admission only: the browser decoder still validates the remaining chunks and pixels.
// IHDR format and CRC follow https://www.w3.org/TR/png/.
export async function validateProjectRaster(
  png: string | Blob,
  width: number,
  height: number,
  maxPixels = standardRasterPixels,
): Promise<void> {
  if (!validRasterSize(width, height, maxPixels)) throw Error('Invalid project PNG dimensions.');
  const bytes = await readProjectRasterHeader(png, projectPngByteLimit(width, height));
  if (bytes.length !== 33 || [137, 80, 78, 71, 13, 10, 26, 10].some((byte, i) => bytes[i] !== byte))
    throw Error('Invalid project PNG header.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (
    view.getUint32(8) !== 13 ||
    view.getUint32(12) !== 0x49484452 ||
    !bitDepths[bytes[25]]?.includes(bytes[24]) ||
    bytes[26] !== 0 ||
    bytes[27] !== 0 ||
    bytes[28] > 1
  )
    throw Error('Invalid project PNG header.');
  let crc = -1;
  for (let i = 12; i < 29; i++) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  if ((crc ^ -1) >>> 0 !== view.getUint32(29)) throw Error('Invalid project PNG header checksum.');
  if (view.getUint32(16) !== width || view.getUint32(20) !== height)
    throw Error('Project PNG dimensions do not match the layer.');
  await validateProjectRasterData(png);
}
