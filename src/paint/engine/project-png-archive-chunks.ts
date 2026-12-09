const pngDataPrefixLength = 'data:image/png;base64,'.length;
const headerSize = 54;

// Paint writes one sRGB tag, one opaque private source chunk and one IDAT.
// Locate only that known carrier layout without interpreting the source bytes.
export async function readArchiveIdat(png: string | Blob) {
  const header =
    typeof png === 'string'
      ? Uint8Array.from(atob(png.slice(pngDataPrefixLength, pngDataPrefixLength + 72)), (c) => c.charCodeAt(0))
      : new Uint8Array(await png.slice(0, headerSize).arrayBuffer());
  if (header.length !== headerSize || header[24] !== 8 || header[25] !== 6 || header[28] !== 0) return;
  const view = new DataView(header.buffer);
  if (view.getUint32(33) !== 1 || view.getUint32(37) !== 0x73524742 || header[41] !== 1) return;
  if (view.getUint32(42) !== 0xd9c92c7f) return;
  if (view.getUint32(50) !== 0x70774253) return;
  const blob = typeof png === 'string' ? await (await fetch(png)).blob() : png;
  const idatStart = 58 + view.getUint32(46);
  if (idatStart + 24 > blob.size) return;
  const idat = new DataView(await blob.slice(idatStart, idatStart + 8).arrayBuffer());
  const idatBytes = idat.getUint32(0);
  if (idat.getUint32(4) !== 0x49444154 || idatStart + 24 + idatBytes !== blob.size) return;
  const end = new DataView(await blob.slice(blob.size - 16).arrayBuffer());
  if (end.getUint32(4) !== 0 || end.getUint32(8) !== 0x49454e44 || end.getUint32(12) !== 0xae426082) return;
  return { data: blob.slice(idatStart + 8, idatStart + 8 + idatBytes), checksum: end.getUint32(0) };
}
