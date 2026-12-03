// Copy-on-write canvases share compressed pixels across history checkpoints.
export function createProjectEncoder(resizeHistory) {
  // Reuse PNG encoding across unchanged copy-on-write layer canvases.
  const recoveryPngs = new WeakMap();
  async function encodeRecoveryLayer({ canvas, id: _id, ...metadata }) {
    let png = recoveryPngs.get(canvas);
    if (!png) {
      png = new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) reject(new Error('Could not encode a recovery layer.'));
          else resolve(blob);
        }, 'image/png');
      });
      recoveryPngs.set(canvas, png);
    }
    try {
      return { ...metadata, png: await png };
    } catch (error) {
      recoveryPngs.delete(canvas);
      throw error;
    }
  }
  async function encodeRecoveryState(state, pixels) {
    const encoded = [];
    for (const item of state.layers) {
      if (!pixels.has(item.canvas)) pixels.set(item.canvas, pixels.size);
      encoded.push({ ...(await encodeRecoveryLayer(item)), pixelId: pixels.get(item.canvas) });
    }
    return {
      format: 'workbench-paint',
      version: 1,
      width: state.width,
      height: state.height,
      active: state.layers.findIndex((item) => item.id === state.activeId),
      layers: encoded,
      resized: resizeHistory.has(state),
    };
  }
  return encodeRecoveryState;
}
