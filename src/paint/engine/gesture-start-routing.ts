import type { DirtyRegion } from './dirty-region.js';
import type { Point } from './axis-hover.js';

type StartState = {
  tool: string;
  button: number;
  handle: boolean;
  sampling: boolean;
  hasSource: boolean;
  isSelection: boolean;
  canEdit(): boolean;
};

/** Clone stamp and Healing brush paint from a source the person picks first. */
export const sourceTool = (tool: string) => tool === 'clone' || tool === 'healing';

export function gestureStartRoute(state: StartState) {
  const { tool } = state;
  if (tool === 'inpaint') return 'inpaint';
  if (state.handle && state.button === 0) return 'resize';
  if (tool === 'fill' || tool === 'eyedropper') return 'point';
  if (tool === 'text') return 'text';
  if (sourceTool(tool) && state.sampling) return 'sample';
  if (tool === 'transform') return 'transform';
  if (tool === 'smart' || tool === 'wand') return tool;
  if (sourceTool(tool) && !state.hasSource) return 'missing-source';
  if (!state.isSelection && !state.canEdit()) return 'locked';
  return 'drawing';
}

export function canStartMaskGesture(
  mode: string,
  corner: string | undefined,
  bounds: DirtyRegion | null,
  point: Point,
) {
  if (!corner && mode !== 'move') return true;
  if (!bounds) return false;
  return (
    Boolean(corner) ||
    (point.x >= bounds.x && point.x <= bounds.x + bounds.w && point.y >= bounds.y && point.y <= bounds.y + bounds.h)
  );
}

export function shouldStartPan(tool: string, space: boolean, button: number, insideStage: boolean) {
  return tool === 'hand' || space || button === 1 || !insideStage;
}
