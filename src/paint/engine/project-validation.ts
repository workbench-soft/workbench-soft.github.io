type Limits = { maxPixels: number; maxLayers: number; maxLayerPixels: number };
type ProjectCandidate = {
  format?: unknown;
  version?: unknown;
  width: number;
  height: number;
  layers?: unknown;
};
type LayerCandidate = {
  name?: unknown;
  visible?: unknown;
  locked?: unknown;
  opacity: number;
  blend: string;
  png?: unknown;
};

export function projectHeader(width: number, height: number, layers: readonly { id: number }[], activeId: number) {
  return {
    format: 'workbench-paint',
    version: 1,
    width,
    height,
    active: layers.findIndex((item) => item.id === activeId),
  };
}

export function validateProject(p: ProjectCandidate | null | undefined, limits: Limits) {
  if (!p || typeof p !== 'object') throw Error('Invalid project.');
  const { width: w, height: h, layers } = p;
  if (
    p.format !== 'workbench-paint' ||
    p.version !== 1 ||
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    w > 8192 ||
    h > 8192 ||
    w * h > limits.maxPixels ||
    !Array.isArray(layers) ||
    layers.length < 1 ||
    layers.length > limits.maxLayers ||
    w * h * layers.length > limits.maxLayerPixels
  )
    throw Error('Invalid project dimensions or layer count.');
  const keys = new Set<string>();
  for (const layer of layers) {
    if (layer?.layerKey === undefined) continue;
    if (!validLayerKey(layer.layerKey) || keys.has(layer.layerKey)) throw Error('Invalid or duplicate layer identity.');
    keys.add(layer.layerKey);
  }
}

export function validLayerKey(key: unknown): key is string {
  return typeof key === 'string' && /^[a-f0-9]{32}$/.test(key);
}

export function validateLayer(
  m: LayerCandidate | null | undefined,
  blendModes: ReadonlySet<string>,
  recovery: boolean,
) {
  if (
    !m ||
    typeof m.name !== 'string' ||
    typeof m.visible !== 'boolean' ||
    typeof m.locked !== 'boolean' ||
    !Number.isFinite(m.opacity) ||
    m.opacity < 0 ||
    m.opacity > 1 ||
    !blendModes.has(m.blend) ||
    (recovery
      ? !(m.png instanceof Blob) || m.png.type !== 'image/png'
      : typeof m.png !== 'string' || !m.png.startsWith('data:image/png;base64,'))
  )
    throw Error('Invalid layer data.');
}
