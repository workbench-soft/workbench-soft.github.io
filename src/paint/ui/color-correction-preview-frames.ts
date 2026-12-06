import type { ScopeView } from './color-correction-scope-job';
import { samePreviewView, type PreviewRequest, type PreviewPixels } from './color-correction-preview-job';

export type PreviewFrame = { view: ScopeView; pixels: Uint8ClampedArray };
export type FrameSlots = { before?: PreviewFrame; after?: PreviewFrame };

function findFrame(slots: FrameSlots, view: ScopeView) {
  return [slots.before, slots.after].find((frame) => samePreviewView(frame?.view, view));
}

// Promote the last after-frame to Before when Auto changes the comparison.
export function planPreviewFrames(slots: FrameSlots, before: ScopeView, after: ScopeView) {
  const beforeFrame = before.enabled ? findFrame(slots, before) : undefined;
  const afterFrame = after.enabled ? findFrame(slots, after) : undefined;
  const frames = { before: beforeFrame ?? slots.before, after: afterFrame ?? slots.after };
  const request: PreviewRequest = {
    before: before.enabled && !beforeFrame ? before : undefined,
    after: after.enabled && !afterFrame ? after : undefined,
  };
  return { frames, request };
}

export function acceptPreviewFrames(slots: FrameSlots, request: PreviewRequest, result: PreviewPixels): FrameSlots {
  return {
    before: request.before && result.before ? { view: request.before, pixels: result.before } : slots.before,
    after: request.after && result.after ? { view: request.after, pixels: result.after } : slots.after,
  };
}

export function previewFrame(slots: FrameSlots, side: keyof FrameSlots, view: ScopeView, original: Uint8ClampedArray) {
  const frame = findFrame(slots, view);
  return {
    // A cached frame for another recipe is not a valid preview of the requested values.
    pixels: !view.enabled ? original : (frame?.pixels ?? original),
    ready: !view.enabled || !!frame,
  };
}
