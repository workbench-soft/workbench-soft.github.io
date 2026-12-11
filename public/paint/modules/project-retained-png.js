// Generated from src/paint/engine/project-retained-png.ts. Do not edit directly.
export const retainedPngs = new WeakMap();
export async function prepareRetainedPng(png) {
  if (typeof png === 'string') return { url: png };
  const url = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(png);
  });
  return { url, blob: png };
}
export function retainedRecoveryPng(canvas) {
  const png = retainedPngs.get(canvas);
  if (png) return png.blob ?? fetch(png.url).then(async (response) => (png.blob = await response.blob()));
}
export async function drawProjectPng(png, width, height, createCanvas, retained) {
  let target;
  const acquire = () => (target ??= createCanvas());
  if (retained || typeof png !== 'string') {
    const path = '/paint/modules/project-png-archive-read.js';
    const reader = await import(path).catch(() => null);
    if (await reader?.drawArchiveRaster(png, acquire).catch(() => false)) {
      const canvas = acquire();
      if (retained) retainedPngs.set(canvas, await prepareRetainedPng(png));
      return canvas;
    }
  }
  const image = new Image();
  const url = typeof png === 'string' ? png : URL.createObjectURL(png);
  try {
    image.src = url;
    await image.decode();
    if (image.naturalWidth !== width || image.naturalHeight !== height) throw Error('Incorrect layer size.');
    const canvas = acquire();
    canvas.getContext('2d').drawImage(image, 0, 0);
    if (retained) retainedPngs.set(canvas, await prepareRetainedPng(png));
    return canvas;
  } finally {
    if (typeof png !== 'string') URL.revokeObjectURL(url);
  }
}
