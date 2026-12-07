type Rect = { left: number; top: number; width: number; height: number };
export type PickerPoint = { x: number; y: number };

export function previewPoint(rect: Rect, width: number, height: number, x: number, y: number): PickerPoint | null {
  if (
    !rect.width ||
    !rect.height ||
    x < rect.left ||
    y < rect.top ||
    x >= rect.left + rect.width ||
    y >= rect.top + rect.height
  )
    return null;
  return {
    x: Math.min(width - 1, Math.floor(((x - rect.left) / rect.width) * width)),
    y: Math.min(height - 1, Math.floor(((y - rect.top) / rect.height) * height)),
  };
}
