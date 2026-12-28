// Generated from src/paint/engine/keyboard-commands.ts. Do not edit directly.
export function modifiedKeyboardCommand(key) {
  if (['+', '=', '-', '0', '1'].includes(key)) {
    if (key === '0') return 'fit';
    if (key === '1') return 'actual';
    return key === '-' ? 'zoomOut' : 'zoomIn';
  }
  if (key === 'a') return 'selectAll';
  if (key === 'd') return 'clearMask';
  return null;
}
export function keyboardPanDelta(key, shift) {
  const step = shift ? 120 : 40;
  return {
    x: key === 'arrowleft' ? step : key === 'arrowright' ? -step : 0,
    y: key === 'arrowup' ? step : key === 'arrowdown' ? -step : 0,
  };
}
export function isGestureModifier(key) {
  return ['Shift', 'Control', 'Meta'].includes(key);
}
export function editorKey({ key, code }) {
  const value = key.charCodeAt(0);
  return key.length === 1 && value >= 28 && value <= 31 && code?.startsWith('Arrow') ? code : key;
}
