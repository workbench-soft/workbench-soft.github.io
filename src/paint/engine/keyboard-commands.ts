export function modifiedKeyboardCommand(key: string) {
  if (key === '+' || key === '=') return 'zoomIn';
  if (key === '-') return 'zoomOut';
  if (key === '0') return 'fit';
  if (key === '1') return 'actual';
  if (key === 'a') return 'selectAll';
  if (key === 'd') return 'clearMask';
  return null;
}

export function keyboardPanDelta(key: string, shift: boolean) {
  return arrowDelta(key, shift ? -120 : -40);
}

export const isArrowKey = (key: string) => /^Arrow(Left|Right|Up|Down)$/.test(key);

export function isGestureModifier(key: string) {
  return ['Shift', 'Control', 'Meta'].includes(key);
}

// Safari can send a control character for a modified arrow while code still names its direction.
export function editorKey({ key, code }: { key: string; code?: string }) {
  return code?.startsWith('Arrow') ? code : key;
}

export function arrowDelta(key: string, step: number) {
  const direction = key.toLowerCase();
  return {
    x: direction === 'arrowleft' ? -step : direction === 'arrowright' ? step : 0,
    y: direction === 'arrowup' ? -step : direction === 'arrowdown' ? step : 0,
  };
}
