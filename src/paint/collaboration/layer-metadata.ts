export const maxPixels = 8_000_000;
export const maxLayerPixels = 32_000_000;
export const maxLayers = 32;
export const blendModes = [
  'source-over',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
] as const;

export type BlendMode = (typeof blendModes)[number];
export type SharedHeader = { version: 1; width: number; height: number };
export type SharedLayer = {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: BlendMode;
  asset: string | null;
  order: number;
};
export type LayerProperties = Pick<SharedLayer, 'name' | 'visible' | 'locked' | 'opacity' | 'blend'>;

export function validateHeader(value: unknown): SharedHeader {
  const header = value as SharedHeader;
  if (
    !header ||
    header.version !== 1 ||
    !Number.isSafeInteger(header.width) ||
    !Number.isSafeInteger(header.height) ||
    header.width <= 0 ||
    header.height <= 0 ||
    header.width * header.height > maxPixels
  )
    throw new RangeError('Invalid shared document dimensions or version.');
  return { version: 1, width: header.width, height: header.height };
}

export function validateLayerId(id: string) {
  if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id)) throw new TypeError('Invalid shared layer ID.');
  return id;
}

export function createLayerId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function validateProperties(value: LayerProperties): LayerProperties {
  if (
    !value ||
    typeof value.name !== 'string' ||
    !value.name.trim() ||
    value.name.length > 120 ||
    typeof value.visible !== 'boolean' ||
    typeof value.locked !== 'boolean' ||
    !Number.isFinite(value.opacity) ||
    value.opacity < 0 ||
    value.opacity > 1 ||
    !blendModes.includes(value.blend)
  )
    throw new TypeError('Invalid shared layer properties.');
  return { name: value.name, visible: value.visible, locked: value.locked, opacity: value.opacity, blend: value.blend };
}

export function validateLayer(value: SharedLayer): SharedLayer {
  if (
    !value ||
    (value.asset !== null && (typeof value.asset !== 'string' || !/^[a-f0-9]{64}$/.test(value.asset))) ||
    !Number.isFinite(value.order) ||
    Math.abs(value.order) > Number.MAX_SAFE_INTEGER
  )
    throw new TypeError('Invalid shared layer asset or order.');
  return { id: validateLayerId(value.id), ...validateProperties(value), asset: value.asset, order: value.order };
}

export function layerCapacity(header: SharedHeader) {
  return Math.min(maxLayers, Math.floor(maxLayerPixels / (header.width * header.height)));
}

export function compareLayers(a: SharedLayer, b: SharedLayer) {
  return a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}
