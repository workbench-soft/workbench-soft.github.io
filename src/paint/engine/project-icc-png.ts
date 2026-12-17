import { validateProjectRaster } from './project-raster-admission.js';
import { prepareRetainedPng } from './project-retained-png.js';
import { hasSupportedContainerIcc } from './project-icc-containers.js';
import { encodeRgbaPng } from './export-rgba-png.js';

const maxSourceBytes = 64 * 1024 * 1024;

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

export async function prepareImportedProjectPng(file: Blob, image: HTMLImageElement) {
  const { naturalWidth: width, naturalHeight: height } = image;
  if (!width || !height || width > 8192 || height > 8192 || width * height > 8_000_000) return;
  if (file.type === 'image/png') {
    await validateProjectRaster(file, width, height);
    if (await hasProjectPngIcc(file)) return prepareRetainedPng(file);
    return;
  }
  if (file.size >= maxSourceBytes || !(await hasSupportedContainerIcc(file))) return;
  const canvas = image.ownerDocument.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;
    context.drawImage(image, 0, 0);
    const png = await encodeRgbaPng(context, width, height, new Uint8Array(await file.arrayBuffer()));
    if (png && png.size <= maxSourceBytes) return prepareRetainedPng(png);
  } finally {
    canvas.width = canvas.height = 0;
  }
}
