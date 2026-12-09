const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value;
});

export function updatePngCrc(bytes: Uint8Array, crc = -1) {
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return crc;
}

export function verifyIdatStream(checksum: number) {
  let crc = updatePngCrc(Uint8Array.of(0x49, 0x44, 0x41, 0x54));
  return new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
    transform(bytes, controller) {
      crc = updatePngCrc(bytes, crc);
      controller.enqueue(bytes);
    },
    flush() {
      if (~crc >>> 0 !== checksum) throw Error('Invalid archive PNG checksum.');
    },
  });
}
