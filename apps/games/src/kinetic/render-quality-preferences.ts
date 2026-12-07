import { isRenderQuality, type RenderQuality } from './scene-quality.ts';

export const QUALITY_KEY = 'kinetic-render-quality-v1';

export function readQuality(storage?: Pick<Storage, 'getItem'>): RenderQuality {
  try {
    const value = storage?.getItem(QUALITY_KEY);
    return isRenderQuality(value) ? value : 'auto';
  } catch {
    return 'auto';
  }
}

export function writeQuality(storage: Pick<Storage, 'setItem'> | undefined, quality: RenderQuality) {
  try {
    if (!storage) return false;
    storage.setItem(QUALITY_KEY, quality);
    return true;
  } catch {
    return false;
  }
}
