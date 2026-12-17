export type DropMode = 'layer' | 'replace';
export type DropChoiceRequest = { count: number; complete: (mode: DropMode | null) => void };

export function blankPixels(data: Uint8ClampedArray, transparent: boolean) {
  for (let i = 0; i < data.length; i += 4) {
    if (transparent) {
      if (data[i + 3] !== 0) return false;
    } else if (data[i] !== 255 || data[i + 1] !== 255 || data[i + 2] !== 255 || data[i + 3] !== 255) {
      return false;
    }
  }
  return true;
}

export async function chooseDropMode(blank: boolean, shared: boolean, choose: () => Promise<DropMode | null>) {
  if (shared) return 'layer';
  if (blank) return 'replace';
  return choose();
}

export function dropAsLayer(mode: DropMode, index: number) {
  return mode === 'layer' || index > 0;
}

type DropLayer = {
  canvas: HTMLCanvasElement;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: string;
  text?: unknown;
  objectLayer?: boolean;
  colorCorrection?: unknown;
};

export function isBlankDocument(
  layers: readonly DropLayer[],
  corrected: boolean,
  hasTransform: (canvas: HTMLCanvasElement) => boolean,
) {
  const [layer] = layers;
  if (
    layers.length !== 1 ||
    !layer.visible ||
    layer.locked ||
    layer.opacity !== 1 ||
    layer.blend !== 'source-over' ||
    layer.text ||
    layer.objectLayer ||
    layer.colorCorrection ||
    corrected ||
    hasTransform(layer.canvas)
  )
    return false;
  const { width, height } = layer.canvas;
  const ctx = layer.canvas.getContext('2d');
  if (!ctx || !width || !height) return false;
  try {
    const transparent = ctx.getImageData(0, 0, 1, 1).data[3] === 0;
    for (let y = 0; y < height; y += 128) {
      if (!blankPixels(ctx.getImageData(0, y, width, Math.min(128, height - y)).data, transparent)) return false;
    }
    return true;
  } catch {
    return false;
  }
}
