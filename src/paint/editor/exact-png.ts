export const loadRgbaPng = (): Promise<typeof import('../engine/export-rgba-png.js')> =>
  import(new URL('./modules/export-rgba-png.js', import.meta.url).href);

// The PNG writer of Firefox and WebKit changes translucent colors. Paint's own
// writer keeps them. A browser that can't run it gets the browser's writer.
export async function encodeExactPng(canvas: HTMLCanvasElement, load = loadRgbaPng) {
  const context = canvas.getContext('2d');
  const encoder = context && (await load().catch(() => null));
  const png = encoder && (await encoder.encodeRgbaPng(context, canvas.width, canvas.height));
  return png || new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
}
