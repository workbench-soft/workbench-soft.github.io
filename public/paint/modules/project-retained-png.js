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
