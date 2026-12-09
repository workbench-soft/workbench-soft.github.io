import type { SmartPoint } from './smart-selection-session-types.js';

type Layer = { id: number; locked: boolean };
type Ports = {
  hit(point: SmartPoint): Layer | null;
  source(): { id: number } | null;
  clearMask(): void;
  select(id: number): void;
  picked(id: number): void;
  target(point: SmartPoint): void;
  refreshFrame(): void;
  move(): boolean;
  progress(message: string): void;
  say(message: string): void;
};

export function selectSmartObject(point: SmartPoint, ports: Ports) {
  const hit = ports.hit(point);
  if (!hit) {
    const base = ports.source();
    if (base) ports.select(base.id);
    return false;
  }
  ports.clearMask();
  ports.select(hit.id);
  ports.picked(hit.id);
  ports.target({ x: Math.floor(point.x), y: Math.floor(point.y) });
  ports.refreshFrame();
  const moved = ports.move();
  const message = hit.locked
    ? 'Object layer selected. Unlock it to move.'
    : moved
      ? 'Existing object selected. Move active; drag to move it.'
      : 'Existing object selected. Press V or hold Alt and drag.';
  ports.progress(message);
  ports.say(message);
  return true;
}

export function smartReturnSource(
  state: {
    selected: boolean;
    selectionLayer: number | null;
    activeId: number;
    pickedLayer: number | null;
    returnTool: string | null;
    previousTool: string;
  },
  sourceId: () => number | null,
) {
  if (state.selected && state.selectionLayer === state.activeId) return state.activeId;
  if (state.pickedLayer === state.activeId || state.returnTool === 'smart' || state.previousTool === 'smart')
    return sourceId();
  return null;
}
