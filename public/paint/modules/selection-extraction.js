// Generated from src/paint/engine/selection-extraction.ts. Do not edit directly.
export function extractSelectionLayer(cut, refine, solid, bounds, original, ports) {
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
