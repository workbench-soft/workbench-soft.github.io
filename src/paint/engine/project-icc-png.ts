import { validateProjectRaster } from './project-raster-admission.js';
import { prepareRetainedPng } from './project-retained-png.js';

// ICC profiles precede raster data in a PNG. Read chunk headers without
// decompressing either the source raster or its embedded profile.
async function hasProjectPngIcc(png: Blob) {
  let offset = 33;
  for (let chunk = 0; chunk < 4096 && offset + 12 <= png.size; chunk++) {
    const view = new DataView(await png.slice(offset, offset + 8).arrayBuffer());
    const size = view.getUint32(0);
    const name = view.getUint32(4);
    if (size > png.size - offset - 12 || name === 0x49444154 || name === 0x49454e44) return false;
    if (name === 0x69434350 && size > 0) return true;
    offset += size + 12;
  }
  return false;
}

export async function prepareImportedProjectPng(file: Blob, width: number, height: number) {
  await validateProjectRaster(file, width, height);
  if (await hasProjectPngIcc(file)) return prepareRetainedPng(file);
}
