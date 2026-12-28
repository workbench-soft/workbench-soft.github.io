// Generated from src/paint/engine/smart-keyboard.ts. Do not edit directly.
import { editorKey } from './keyboard-commands.js';
export function smartKeyboardTarget(event, state) {
  if (state.tool !== 'smart' || !state.canvas || event.ctrlKey || event.metaKey || state.busy) return null;
  const key = editorKey(event);
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'].includes(key)) return null;
  const before = state.point || { x: Math.floor(state.width / 2), y: Math.floor(state.height / 2) };
  const step = event.shiftKey ? 1 : Math.max(1, Math.round(12 / state.zoom));
  const dx = key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0;
  const dy = key === 'ArrowUp' ? -step : key === 'ArrowDown' ? step : 0;
  const point = {
    x: Math.max(0, Math.min(state.width - 1, before.x + dx)),
    y: Math.max(0, Math.min(state.height - 1, before.y + dy)),
  };
  const enter = key === 'Enter';
  const sx = state.view.x + point.x * state.zoom;
  const sy = state.view.y + point.y * state.zoom;
  const outside = sx < 16 || sx > state.viewport.width - 16 || sy < 16 || sy > state.viewport.height - 16;
  const pan =
    !enter && outside
      ? { x: state.viewport.width / 2 - point.x * state.zoom, y: state.viewport.height / 2 - point.y * state.zoom }
      : null;
  return { point, select: enter && !event.repeat, announce: !enter, pan };
}
