export function modifiedKeyboardCommand(key: string) {
  if (['+', '=', '-', '0', '1'].includes(key)) {
    if (key === '0') return 'fit';
    if (key === '1') return 'actual';
    return key === '-' ? 'zoomOut' : 'zoomIn';
  }
  if (key === 'a') return 'selectAll';
  if (key === 'd') return 'clearMask';
  return null;
}

export function keyboardPanDelta(key: string, shift: boolean) {
  const step = shift ? 120 : 40;
  return {
    x: key === 'arrowleft' ? step : key === 'arrowright' ? -step : 0,
    y: key === 'arrowup' ? step : key === 'arrowdown' ? -step : 0,
  };
}

export function isGestureModifier(key: string) {
  return ['Shift', 'Control', 'Meta'].includes(key);
}

// Safari can send a control character for a modified arrow while code still names its direction.
export function editorKey({ key, code }: { key: string; code?: string }) {
  const value = key.charCodeAt(0);
  return key.length === 1 && value >= 28 && value <= 31 && code?.startsWith('Arrow') ? code : key;
}
