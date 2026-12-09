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
