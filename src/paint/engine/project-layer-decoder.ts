type Layer = { id: number; canvas: HTMLCanvasElement };
type SerializedLayer = {
  name: string;
  png: string | Blob;
  pixelId?: number;
  originalRaster?: unknown;
  retainedSourcePng?: unknown;
};
type Project<M extends SerializedLayer> = { width: number; height: number; layers: readonly M[]; active?: number };
type Pixels = Map<number, HTMLCanvasElement>;
type Ports<M extends SerializedLayer, L extends Layer, H extends object> = {
  recovery: boolean;
  validateProject: (project: Project<M>) => void;
  validateLayer: (layer: M) => void;
  validateSource: (source: unknown, width: number, height: number) => void;
  validateImages: (layer: M, width: number, height: number) => Promise<void>;
  reserve: (pixels: Pixels, width: number, height: number) => void;
  newLayer: (name: string, width: number, height: number) => L;
  decodeRaster: (
    png: string | Blob,
    canvas: HTMLCanvasElement,
    width: number,
    height: number,
    retained?: boolean,
  ) => Promise<void>;
  restoreSource: (layer: L, source: unknown, width: number, height: number) => Promise<void>;
  metadata: (layer: M) => H;
};

export async function decodeProjectLayers<M extends SerializedLayer, L extends Layer, H extends object>(
  p: Project<M>,
  pixels: Pixels,
  ports: Ports<M, L, H>,
) {
  ports.validateProject(p);
  const { width, height } = p;
  for (const m of p.layers) {
    ports.validateLayer(m);
    ports.validateSource(m.originalRaster, width, height);
  }
  for (const m of p.layers) await ports.validateImages(m, width, height);
  const layers = [];
  for (const m of p.layers) {
    const key = ports.recovery && Number.isInteger(m.pixelId) ? m.pixelId! : null;
    const shared = key === null ? null : pixels.get(key);
    if (ports.recovery && !shared) ports.reserve(pixels, width, height);
    const item = ports.newLayer(m.name.slice(0, 120), shared ? 1 : width, shared ? 1 : height);
    if (shared) {
      if (shared.width !== width || shared.height !== height) throw Error('Incorrect layer size.');
      item.canvas = shared;
    } else {
      await ports.decodeRaster(m.png, item.canvas, width, height, m.retainedSourcePng === true);
      if (key !== null) pixels.set(key, item.canvas);
    }
    await ports.restoreSource(item, m.originalRaster, width, height);
    layers.push({ ...item, ...ports.metadata(m) });
  }
  const activeId = layers[Number.isInteger(p.active) ? p.active! : -1]?.id ?? layers.at(-1)!.id;
  return { width, height, layers, activeId };
}
