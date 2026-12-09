// Generated from src/paint/engine/project-icc-containers.ts. Do not edit directly.
const jpegProfile = 'ICC_PROFILE\0';
async function hasJpegIcc(file) {
  const magic = new DataView(await file.slice(0, 2).arrayBuffer());
  if (magic.byteLength !== 2 || magic.getUint16(0) !== 0xffd8) return false;
  let offset = 2;
  for (let segment = 0; segment < 4096 && offset + 4 <= file.size; segment++) {
    const view = new DataView(await file.slice(offset, offset + 18).arrayBuffer());
    const marker = view.getUint16(0);
    const length = view.getUint16(2);
    if (marker === 0xffff) {
      offset++;
      continue;
    }
    if (marker < 0xffc0 || marker === 0xffda || marker === 0xffd9 || length < 2) return false;
    if (offset + 2 + length > file.size) return false;
    if (marker === 0xffe2 && length > 16) {
      const label = new Uint8Array(view.buffer, 4, 12);
      if (String.fromCharCode(...label) === jpegProfile) return true;
    }
    offset += 2 + length;
  }
  return false;
}
async function hasWebpIcc(file) {
  const header = new DataView(await file.slice(0, 30).arrayBuffer());
  if (header.byteLength < 30 || header.getUint32(0) !== 0x52494646 || header.getUint32(8) !== 0x57454250) return false;
  if (header.getUint32(4, true) + 8 !== file.size || header.getUint32(12) !== 0x56503858) return false;
  if (header.getUint32(16, true) !== 10 || (header.getUint8(20) & 0x22) !== 0x20) return false;
  let offset = 30;
  for (let chunk = 0; chunk < 4096 && offset + 8 <= file.size; chunk++) {
    const view = new DataView(await file.slice(offset, offset + 8).arrayBuffer());
    const name = view.getUint32(0);
    const length = view.getUint32(4, true);
    if (offset + 8 + length + (length % 2) > file.size) return false;
    if (name === 0x49434350) return length > 0;
    if (name === 0x56503820 || name === 0x5650384c) return false;
    offset += 8 + length + (length % 2);
  }
  return false;
}
export function hasSupportedContainerIcc(file) {
  return file.type === 'image/jpeg' ? hasJpegIcc(file) : file.type === 'image/webp' ? hasWebpIcc(file) : false;
}
