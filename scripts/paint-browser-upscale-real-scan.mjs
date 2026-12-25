import { hash, loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';

/**
 * Crops of the 6204 x 7755 px NASA portrait of Mae Jemison. Each one is at least as large as
 * its enlarged result, so the result is compared with real detail and not with a resized copy.
 */
export async function loadUpscaleScan() {
  const bytes = await loadPhotographyAsset('jemison.jpg');
  const url = 'data:image/jpeg;base64,' + bytes.toString('base64');
  const crop = (...area) => ({ url, crop: area });
  return {
    sha256: hash(bytes),
    small: crop(2952, 1296, 1536, 1152),
    large: [
      { name: 'photo-tiled-offline-4x', photo: crop(3080, 1320, 1280, 960), width: 320, height: 240, cancel: true },
      {
        name: 'photo-editable-limit-offline-4x',
        photo: crop(1200, 700, 4000, 2000),
        width: 1000,
        height: 500,
        apply: true,
      },
      {
        name: 'photo-export-limit-offline-4x',
        photo: crop(100, 500, 6000, 4000),
        width: 1500,
        height: 1000,
        exportOnly: true,
      },
    ],
  };
}
