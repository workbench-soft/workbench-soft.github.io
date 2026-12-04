const prefix = 'data:image/png;base64,';
const maxBytes = 64 * 1024 * 1024;
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const bitDepths: Readonly<Record<number, readonly number[]>> = {
  0: [1, 2, 4, 8, 16],
  2: [8, 16],
  3: [1, 2, 4, 8],
  4: [8, 16],
  6: [8, 16],
};

function dataHeader(value: string) {
  if (!value.startsWith(prefix)) throw Error('Invalid project PNG data.');
  const length = value.length - prefix.length;
  if (length > Math.ceil(maxBytes / 3) * 4) throw Error('Project PNG exceeds the 64 MiB limit.');
  if (length < 44 || length % 4) throw Error('Invalid project PNG data.');
  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0;
  if ((length / 4) * 3 - padding > maxBytes) throw Error('Project PNG exceeds the 64 MiB limit.');
  const invalid = /[^A-Za-z0-9+/]/g;
  invalid.lastIndex = prefix.length;
  if ((invalid.exec(value)?.index ?? value.length) !== value.length - padding) throw Error('Invalid project PNG data.');
  if (padding && alphabet.indexOf(value[value.length - padding - 1]) % (padding === 2 ? 16 : 4))
    throw Error('Invalid project PNG padding.');
  // Decode only the signature and IHDR; never copy the full encoded raster.
  return Uint8Array.from(atob(value.slice(prefix.length, prefix.length + 44)), (byte) => byte.charCodeAt(0));
}

async function readHeader(png: string | Blob) {
  if (typeof png === 'string') return dataHeader(png);
  if (!(png instanceof Blob) || png.type !== 'image/png') throw Error('Invalid project PNG data.');
  if (png.size > maxBytes) throw Error('Project PNG exceeds the 64 MiB limit.');
  if (png.size < 33) throw Error('Invalid project PNG header.');
  return new Uint8Array(await png.slice(0, 33).arrayBuffer());
}

// Admission only: the browser decoder still validates the remaining chunks and pixels.
// IHDR format and CRC follow https://www.w3.org/TR/png/.
export async function validateProjectRaster(png: string | Blob, width: number, height: number): Promise<void> {
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 8192 ||
    height > 8192 ||
    width * height > 8_000_000
  )
    throw Error('Invalid project PNG dimensions.');
  const bytes = await readHeader(png);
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
}
