type Retained = { url: string; blob?: Blob };

// Corrections retain the source canvas identity. A destructive raster edit
// creates a new canvas without a retained PNG.
export const retainedPngs = new WeakMap<object, Retained>();

export async function prepareRetainedPng(png: Blob | string): Promise<Retained> {
  if (typeof png === 'string') return { url: png };
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(png);
  });
  return { url, blob: png };
}

export function retainedRecoveryPng(canvas: object) {
  const png = retainedPngs.get(canvas);
  if (png) return png.blob ?? fetch(png.url).then(async (response) => (png.blob = await response.blob()));
}

export async function drawProjectPng(
  png: string | Blob,
  width: number,
  height: number,
  createCanvas: () => HTMLCanvasElement,
  retained: boolean,
) {
  let target: HTMLCanvasElement | undefined;
  const acquire = () => (target ??= createCanvas());
  // Native decoders round translucent colors, so Paint's own PNGs are read exactly first.
  const path = '/paint/modules/project-png-archive-read.js';
  const reader: typeof import('./project-png-archive-read.js') | null = await import(path).catch(() => null);
  if (await reader?.drawArchiveRaster(png, acquire).catch(() => false)) {
    const canvas = acquire();
    if (retained) retainedPngs.set(canvas, await prepareRetainedPng(png));
    return canvas;
  }
  const image = new Image();
  const url = typeof png === 'string' ? png : URL.createObjectURL(png);
  try {
    image.src = url;
    await image.decode();
    if (image.naturalWidth !== width || image.naturalHeight !== height) throw Error('Incorrect layer size.');
    const canvas = acquire();
    // The import draws in main memory too: Chrome's GPU rounds a color profile differently.
    canvas.getContext('2d', { willReadFrequently: true })!.drawImage(image, 0, 0);
    if (retained) retainedPngs.set(canvas, await prepareRetainedPng(png));
    return canvas;
  } finally {
    if (typeof png !== 'string') URL.revokeObjectURL(url);
  }
}
