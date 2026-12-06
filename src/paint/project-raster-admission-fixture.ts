import { crc32 } from 'node:zlib';

export function pngHeader(width = 2, height = 3, fields = [8, 6, 0, 0, 0]) {
  const bytes = Buffer.alloc(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  bytes.set(fields, 24);
  bytes.writeUInt32BE(crc32(bytes.subarray(12, 29)), 29);
  return bytes;
}

export function pngUrl(bytes = pngHeader()) {
  return 'data:image/png;base64,' + bytes.toString('base64');
}

export function pngBlob(bytes = pngHeader()) {
  return new Blob([bytes], { type: 'image/png' });
}
