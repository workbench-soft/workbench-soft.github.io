import { crc32, deflateSync } from 'node:zlib';

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const [length, checksum] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
}

/**
 * Straight RGBA bytes in the layout of a layer that Paint saved, so the editor reads each byte as it is.
 * A PNG from `toDataURL` rounds a translucent pixel twice before the check starts.
 */
export function exactPngUrl(rgba, width, height) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6], 8);
  const stride = width * 4;
  const rows = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1);
    rows[start] = 1; // PNG Sub filter.
    for (let i = 0; i < stride; i++) {
      const at = y * stride + i;
      rows[start + 1 + i] = (rgba[at] - (i < 4 ? 0 : rgba[at - 4])) & 255;
    }
  }
  const parts = [chunk('IHDR', header), chunk('sRGB', Buffer.of(1)), chunk('IDAT', deflateSync(rows))];
  const png = Buffer.concat([signature, ...parts, chunk('IEND', Buffer.alloc(0))]);
  return 'data:image/png;base64,' + png.toString('base64');
}
