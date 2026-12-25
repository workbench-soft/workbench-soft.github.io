export const loadRgbaPng = (): Promise<typeof import('../engine/export-rgba-png.js')> =>
  import(new URL('./modules/export-rgba-png.js', import.meta.url).href);

// Without its own PNG writer, Paint takes the one of the browser.
export const encodeExactPng = (canvas: HTMLCanvasElement, load = loadRgbaPng) =>
  load().then(
    (writer) => writer.encode(canvas),
    () => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve)),
  );
