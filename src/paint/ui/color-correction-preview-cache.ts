import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { renderPanelPreview } from './color-correction-panel-model';

export function createCorrectionPreviewCache() {
  let cache: { source: ColorScopeInput; settings: AdvancedCorrectionSettings; pixels: Uint8ClampedArray } | undefined;
  return (source: ColorScopeInput, settings: AdvancedCorrectionSettings, enabled: boolean) => {
    if (!enabled) return source.pixels;
    if (cache?.source !== source || cache.settings !== settings) {
      const reuse = cache?.pixels.length === source.pixels.length ? cache.pixels : undefined;
      cache = { source, settings, pixels: renderPanelPreview(source, settings, reuse) };
    }
    return cache.pixels;
  };
}
