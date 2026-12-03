export async function decodeProjectState(p, draftId, pixels, limits) {
  const { maxPixels, maxLayers, maxLayerPixels, blendModes, newLayer, validText, resizeHistory } = limits;
  if (!p) throw Error('Project is no longer available.');
  const w = p.width,
    h = p.height;
  if (
    p.format !== 'workbench-paint' ||
    p.version !== 1 ||
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    w > 8192 ||
    h > 8192 ||
    w * h > maxPixels ||
    !Array.isArray(p.layers) ||
    p.layers.length < 1 ||
    p.layers.length > maxLayers ||
    w * h * p.layers.length > maxLayerPixels
  )
    throw Error('Invalid project dimensions or layer count.');
  const restored = [];
  for (const m of p.layers) {
    if (
      typeof m.name !== 'string' ||
      typeof m.visible !== 'boolean' ||
      typeof m.locked !== 'boolean' ||
      typeof m.opacity !== 'number' ||
      m.opacity < 0 ||
      m.opacity > 1 ||
      !blendModes.has(m.blend) ||
      (draftId
        ? !(m.png instanceof Blob) || m.png.type !== 'image/png'
        : typeof m.png !== 'string' || !m.png.startsWith('data:image/png;base64,'))
    )
      throw Error('Invalid layer data.');
    const key = draftId && Number.isInteger(m.pixelId) ? m.pixelId : null;
    const shared = key === null ? null : pixels.get(key);
    const item = newLayer(m.name.slice(0, 120), shared ? 1 : w, shared ? 1 : h);
    if (shared) {
      if (shared.width !== w || shared.height !== h) throw Error('Incorrect layer size.');
      item.canvas = shared;
    } else {
      const bitmap = new Image();
      const url = draftId ? URL.createObjectURL(m.png) : m.png;
      try {
        bitmap.src = url;
        await bitmap.decode();
        if (bitmap.naturalWidth !== w || bitmap.naturalHeight !== h) throw Error('Incorrect layer size.');
        item.canvas.getContext('2d').drawImage(bitmap, 0, 0);
        if (key !== null) {
          pixels.set(key, item.canvas);
          const total = [...pixels.values()].reduce((n, c) => n + c.width * c.height * 4, 0);
          if (total > 384 * 1024 * 1024) throw Error('Project history is too large to restore safely.');
        }
      } finally {
        if (draftId) URL.revokeObjectURL(url);
      }
    }
    restored.push({
      ...item,
      visible: m.visible,
      locked: m.locked,
      opacity: m.opacity,
      blend: m.blend,
      text: validText(m.text) ? m.text : null,
    });
  }
  const state = {
    width: w,
    height: h,
    layers: restored,
    activeId: restored[Number.isInteger(p.active) ? p.active : -1]?.id ?? restored.at(-1).id,
    revision: Symbol(),
  };
  if (p.resized) resizeHistory.add(state);
  return state;
}
