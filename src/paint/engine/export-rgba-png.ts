const signature = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value;
});

function chunk(type: number, data = new Uint8Array(0)) {
  const header = new Uint8Array(8);
  const view = new DataView(header.buffer);
  view.setUint32(0, data.length);
  view.setUint32(4, type);
  let crc = -1;
  for (let i = 4; i < 8; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ header[i]) & 255];
  for (let i = 0; i < data.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ data[i]) & 255];
  const checksum = new DataView(new ArrayBuffer(4));
  checksum.setUint32(0, crc ^ -1);
  return [header, data, checksum.buffer];
}

function scanlines(context: CanvasRenderingContext2D, width: number, height: number) {
  let y = 0;
  const step = Math.max(1, Math.floor(65536 / width));
  const rowBytes = width * 4;
  return new ReadableStream<Uint8Array<ArrayBuffer>>({
    pull(controller) {
      const rows = Math.min(step, height - y);
      const rgba = context.getImageData(0, y, width, rows).data;
      const encoded = new Uint8Array(rows * (rowBytes + 1));
      for (let row = 0; row < rows; row++) {
        const source = row * rowBytes;
        const target = source + row;
        encoded[target] = 1; // PNG Sub filter.
        for (let i = 0; i < rowBytes; i++) {
          encoded[target + 1 + i] = rgba[source + i] - (i < 4 ? 0 : rgba[source + i - 4]);
        }
      }
      y += rows;
      controller.enqueue(encoded);
      if (y === height) controller.close();
    },
  });
}

// Browser-native PNG encoders can round translucent color bytes differently
// from getImageData. Write the exact straight-alpha sRGB values instead.
export async function encodeRgbaPng(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  source?: Uint8Array<ArrayBuffer>,
) {
  if (typeof CompressionStream !== 'function') return;
  const ihdr = new Uint8Array(13);
  const size = new DataView(ihdr.buffer);
  size.setUint32(0, width);
  size.setUint32(4, height);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const compressed = scanlines(context, width, height).pipeThrough(new CompressionStream('deflate'));
  return new Blob(
    [
      signature,
      ...chunk(0x49484452, ihdr),
      ...chunk(0x73524742, Uint8Array.of(1)),
      // pwBS is a private ancillary chunk. PNG readers ignore the source bytes.
      ...(source ? chunk(0x70774253, source) : []),
      ...chunk(0x49444154, new Uint8Array(await new Response(compressed).arrayBuffer())),
      ...chunk(0x49454e44),
    ],
    { type: 'image/png' },
  );
}
