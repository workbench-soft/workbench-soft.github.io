import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { ScopeView } from './color-correction-scope-job';
import { renderPanelPreview } from './color-correction-panel-model';
import type { ColorReply, ColorWork } from './color-correction-worker-queue';

export type PreviewRequest = { before?: ScopeView; after?: ScopeView };
export type PreviewPixels = { before?: Uint8ClampedArray; after?: Uint8ClampedArray };
export type PreviewMessage =
  | { kind: 'source'; source: ColorScopeInput }
  | { kind: 'calculate'; work: ColorWork<PreviewRequest> };
export type PreviewReply = ColorReply<PreviewPixels>;

export function samePreviewView(a: ScopeView | undefined, b: ScopeView | undefined) {
  return !!a && !!b && a.settings === b.settings && a.enabled === b.enabled;
}

function render(source: ColorScopeInput, view: ScopeView) {
  // Never transfer the worker's original input; it is reused for the session.
  return view.enabled ? renderPanelPreview(source, view.settings) : source.pixels.slice();
}

export function calculatePreviewFrames(source: ColorScopeInput, request: PreviewRequest): PreviewPixels {
  const before = request.before ? render(source, request.before) : undefined;
  const after = request.after
    ? before && samePreviewView(request.before, request.after)
      ? before
      : render(source, request.after)
    : undefined;
  return { before, after };
}

export function previewTransfers(result: PreviewPixels): Transferable[] {
  return [
    ...new Set(
      [result.before?.buffer, result.after?.buffer].filter(
        (buffer): buffer is ArrayBuffer => buffer instanceof ArrayBuffer,
      ),
    ),
  ];
}
