type Bounds = { x: number; y: number; w: number; h: number };
type Layer = {
  canvas: HTMLCanvasElement;
  name: string;
  opacity: number;
  blend: string;
  objectSourceKey?: string;
};
type Extracted = {
  count: number;
  bounds: Bounds;
  pixels: ImageData;
  coverage: ImageData;
  object: Uint8ClampedArray<ArrayBuffer>;
  background: Uint8ClampedArray;
};
type Ports<S, L extends Layer> = {
  extractSmart(canvas: HTMLCanvasElement, bounds: Bounds): Extracted;
  extractManual(canvas: HTMLCanvasElement, bounds: Bounds, cut: boolean): Extracted;
  prepareEdit(): S;
  documentState(): S;
  makeProjectId(): string;
  newLayer(name: string): L;
  writeObject(
    canvas: HTMLCanvasElement,
    pixels: Uint8ClampedArray<ArrayBuffer>,
    w: number,
    h: number,
    x: number,
    y: number,
  ): void;
  fillPixels(pixels: Uint8ClampedArray, coverage: Uint8ClampedArray): void;
  writeBackground(pixels: ImageData, x: number, y: number): void;
  replaceActive(patch: { text?: null; objectSourceKey: string }): void;
  insertAndActivate(layer: L & { objectLayer: boolean; objectOrigin: string }): void;
  resetClone(): void;
};

export function extractSelectionLayer<S, L extends Layer>(
  cut: boolean,
  refine: boolean,
  solid: boolean,
  bounds: Bounds,
  original: Layer,
  ports: Ports<S, L>,
) {
  const extracted = refine
    ? ports.extractSmart(original.canvas, bounds)
    : ports.extractManual(original.canvas, bounds, cut);
  if (!extracted.count) return null;
  const { bounds: region, pixels, coverage, object, background } = extracted;
  const { x, y, w, h } = region;
  const before = cut ? ports.prepareEdit() : ports.documentState();
  const origin = original.objectSourceKey || ports.makeProjectId();
  const item = {
    ...ports.newLayer(original.name + ' selection'),
    opacity: original.opacity,
    blend: original.blend,
    objectLayer: true,
    objectOrigin: origin,
  };
  ports.writeObject(item.canvas, object, w, h, x, y);
  if (cut) {
    if (solid) ports.fillPixels(pixels.data, coverage.data);
    else pixels.data.set(background);
    ports.writeBackground(pixels, x, y);
    ports.replaceActive({ text: null, objectSourceKey: origin });
  } else ports.replaceActive({ objectSourceKey: origin });
  ports.insertAndActivate(item);
  ports.resetClone();
  return { before, item, bounds: region };
}
