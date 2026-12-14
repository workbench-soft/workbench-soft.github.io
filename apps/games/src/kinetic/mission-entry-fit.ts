import type { EditorState } from './state.ts';
import { PANEL_BREAKPOINT } from './panel-model.ts';
import { workbenchBounds } from './workbench-bounds.ts';
import { fitCamera } from './viewport-fit.ts';
import { visibleSceneRegion, type Rectangle } from './visible-scene-centre.ts';

const entered = new WeakMap<EditorState, number>();

/** Frame a planar mission once, without fighting later manual zoom or room snapshots. */
export function fitMissionOnEntry(
  s: EditorState,
  compact = typeof window !== 'undefined' && window.innerWidth <= PANEL_BREAKPOINT,
  region?: Rectangle,
) {
  if (!s.connected || s.width <= 1 || s.height <= 1 || s.phase !== 'edit' || entered.get(s) === s.level)
    return false;
  entered.set(s, s.level);
  if (!compact || s.level === -1 || s.design.space === 'spatial') return false;
  const bounds = workbenchBounds(s, false, false);
  if (!bounds) return false;
  const full = { left: 0, top: 0, right: s.width, bottom: s.height };
  const candidate = region ?? (typeof document !== 'undefined' ? visibleSceneRegion(s) : full);
  const width = candidate.right - candidate.left;
  const height = candidate.bottom - candidate.top;
  const area = width >= s.width / 2 && height >= s.height / 3 ? candidate : full;
  const { scale, ox, oy } = fitCamera(bounds, area.right - area.left, area.bottom - area.top);
  Object.assign(s, { scale, ox: ox + area.left, oy: oy + area.top, velocity: { x: 0, y: 0 } });
  s.invalidate();
  return true;
}
