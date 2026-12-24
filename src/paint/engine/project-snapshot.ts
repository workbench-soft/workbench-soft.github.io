type Layer = { id: number; canvas: HTMLCanvasElement };
type State<L extends Layer> = { width: number; height: number; activeId: number; layers: readonly L[] };
type Pixels = Map<HTMLCanvasElement, number>;
type Ports<L extends Layer, E, R, H> = {
  encodeLayer: (layer: L) => Promise<E>;
  encodeSource: (canvas: HTMLCanvasElement, pixels: Pixels) => Promise<R | undefined>;
  header: (width: number, height: number, layers: readonly L[], activeId: number) => H;
  resized: (state: State<L>) => boolean;
};

// A shared pixel map preserves raster identity across the entire history.
export async function encodeProjectSnapshot<L extends Layer, E, R, H>(
  state: State<L>,
  pixels: Pixels,
  ports: Ports<L, E, R, H>,
): Promise<H & { layers: Array<E & { pixelId: number; originalRaster?: R }>; resized: boolean }> {
  const encoded: Array<E & { pixelId: number; originalRaster?: R }> = [];
  for (const item of state.layers) {
    if (!pixels.has(item.canvas)) pixels.set(item.canvas, pixels.size);
    const pixelId = pixels.get(item.canvas)!;
    const originalRaster = await ports.encodeSource(item.canvas, pixels);
    encoded.push({
      ...(await ports.encodeLayer(item)),
      pixelId,
      ...(originalRaster ? { originalRaster } : {}),
    });
  }
  return {
    ...ports.header(state.width, state.height, state.layers, state.activeId),
    layers: encoded,
    resized: ports.resized(state),
  };
}
