// Generated from src/paint/engine/keyboard-commands.ts. Do not edit directly.
export function modifiedKeyboardCommand(key) {
  if (key === '+' || key === '=') return 'zoomIn';
  if (key === '-') return 'zoomOut';
  if (key === '0') return 'fit';
  if (key === '1') return 'actual';
  if (key === 'a') return 'selectAll';
  if (key === 'd') return 'clearMask';
  return null;
}
export function keyboardPanDelta(key, shift) {
  return arrowDelta(key, shift ? -120 : -40);
}
export const isArrowKey = (key) => /^Arrow(Left|Right|Up|Down)$/.test(key);
export function isGestureModifier(key) {
  return ['Shift', 'Control', 'Meta'].includes(key);
}
export function editorKey({ key, code }) {
  return code?.startsWith('Arrow') ? code : key;
}
export function arrowDelta(key, step) {
  const direction = key.toLowerCase();
  return {
    x: direction === 'arrowleft' ? -step : direction === 'arrowright' ? step : 0,
    y: direction === 'arrowup' ? -step : direction === 'arrowdown' ? step : 0,
  };
}
