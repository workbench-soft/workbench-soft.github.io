import { fitCamera, type Bounds } from './viewport-fit.ts';
import { unproject } from './camera.ts';
import type { EditorState } from './state.ts';

export type Rectangle = { left: number; top: number; right: number; bottom: number };

export function clearSceneRegion(board: Rectangle, blockers: readonly Rectangle[], mission?: Bounds) {
  // Native DOMRect coordinates are inherited accessors, so object spread loses them.
  let regions = [{ left: board.left, top: board.top, right: board.right, bottom: board.bottom }];
  for (const block of blockers) {
    regions = regions.flatMap((region) => {
      const left = Math.max(region.left, block.left),
        right = Math.min(region.right, block.right);
      const top = Math.max(region.top, block.top),
        bottom = Math.min(region.bottom, block.bottom);
      if (left >= right || top >= bottom) return [region];
      return [
        { ...region, bottom: top },
        { ...region, top: bottom },
        mission ? { ...region, right: left } : { left: region.left, right: left, top, bottom },
        mission ? { ...region, left: right } : { left: right, right: region.right, top, bottom },
      ].filter((item) => item.right > item.left && item.bottom > item.top);
    });
  }
  // A wide but shallow strip can be unusable for a tall mission.
  const size = (area: Rectangle) => {
    const width = area.right - area.left,
      height = area.bottom - area.top;
    return mission ? fitCamera(mission, width, height).scale : width * height;
  };
  return regions.reduce((best, area) => (size(area) > size(best) ? area : best), regions[0] ?? board);
}

export function visibleSceneRegion(s: EditorState, mission?: Bounds): Rectangle {
  const board = s.board.getBoundingClientRect();
  const controls = '.editor-panel, .canvas-top, .transport, .objective';
  const blockers = [...document.querySelectorAll(mission ? controls + ', #notice, #reset-mission' : controls)]
    .filter((node) => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden')
    .map((node) => {
      const rect = node.getBoundingClientRect();
      // Keep the target stable while clipboard progress changes the notice text.
      return !mission && node.matches('.transport')
        ? { left: board.left, right: board.right, top: rect.top - 52, bottom: board.bottom }
        : rect;
    });
  const area = clearSceneRegion(board, blockers, mission);
  return {
    left: area.left - board.left,
    right: area.right - board.left,
    top: area.top - board.top,
    bottom: area.bottom - board.top,
  };
}

export function visibleSceneCentre(s: EditorState, area = visibleSceneRegion(s)) {
  const x = ((area.left + area.right) / 2 - s.ox) / s.scale - 480;
  const y = ((area.top + area.bottom) / 2 - s.oy) / s.scale - 310;
  const point = s.orbit ? unproject(x, y, s.yaw, s.pitch, s.roll) : { x, y };
  return { x: point.x + 480, y: point.y + 310 };
}
