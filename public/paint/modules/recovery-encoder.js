// Generated from src/paint/engine/recovery-encoder.ts. Do not edit directly.
export function createRecoveryEncoder() {
  const pngs = new WeakMap();
  return async function encodeRecoveryLayer({ canvas, id: _id, ...metadata }) {
    let png = pngs.get(canvas);
    if (!png) {
      png = new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) reject(new Error('Could not encode a recovery layer.'));
          else resolve(blob);
        }, 'image/png');
      });
      pngs.set(canvas, png);
    }
    try {
      return { ...metadata, png: await png };
    } catch (error) {
      pngs.delete(canvas);
      throw error;
    }
  };
}
