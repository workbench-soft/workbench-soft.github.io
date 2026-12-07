import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { calculateColorScopes } from '../engine/color-correction-scopes';
import { renderPanelPreview } from './color-correction-panel-model';

export type ScopeView = { settings: AdvancedCorrectionSettings; enabled: boolean };
export type ScopeResult = ReturnType<typeof calculateColorScopes>;
export type ScopeWork = { id: number; view: ScopeView };
export type ScopeMessage = { kind: 'source'; source: ColorScopeInput } | { kind: 'calculate'; work: ScopeWork };
export type ScopeReply = { id: number; result: ScopeResult | null };

export function calculateScopePreview(source: ColorScopeInput, view: ScopeView): ScopeResult {
  const pixels = view.enabled ? renderPanelPreview(source, view.settings) : source.pixels;
  return calculateColorScopes({ ...source, pixels });
}

export function scopeTransfers(result: ScopeResult): Transferable[] {
  return [
    ...Object.values(result.histograms),
    result.waveform,
    ...Object.values(result.parade),
    result.vectorscope,
  ].map((array) => array.buffer as ArrayBuffer);
}
