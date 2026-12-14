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
