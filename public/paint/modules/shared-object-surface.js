// Generated from src/paint/engine/shared-object-surface.ts. Do not edit directly.
export function createSharedObjectSurface(ports) {
  const originals = new Map();
  let pixels = 0;
  return {
    get pixels() {
      return pixels;
    },
    apply(layer, canvas) {
      const { originalRaster, ...metadata } = layer.object ?? {};
      if (originalRaster) {
        const source = layer.originalPixels;
        if (!ports || !source || source.length !== originalRaster.width * originalRaster.height * 4)
          throw new Error('Retained original pixels are unavailable.');
        let original = originals.get(source);
        if (!original) {
          original = ports.makeCanvas();
          original.width = originalRaster.width;
          original.height = originalRaster.height;
          const context = original.getContext('2d');
          if (!context) throw new Error('Canvas 2D context is unavailable.');
          context.putImageData(new ImageData(new Uint8ClampedArray(source), original.width, original.height), 0, 0);
          originals.set(source, original);
          pixels += original.width * original.height;
        }
        ports.rasterTransforms.restore(canvas, {
          canvas: original,
          bounds: { ...originalRaster.bounds },
          matrix: [...originalRaster.matrix],
        });
      }
      return structuredClone(metadata);
    },
  };
}
