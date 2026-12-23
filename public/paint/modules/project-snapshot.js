// Generated from src/paint/engine/project-snapshot.ts. Do not edit directly.
export async function encodeProjectSnapshot(state, pixels, ports) {
  const encoded = [];
  for (const item of state.layers) {
    if (!pixels.has(item.canvas)) pixels.set(item.canvas, pixels.size);
    const pixelId = pixels.get(item.canvas);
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
