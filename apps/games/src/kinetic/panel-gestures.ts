import type { PanelId, PanelLimits } from './panel-model.ts';

export function panelResizeKey(
  id: PanelId,
  key: string,
  current: number,
  limits: PanelLimits,
  shift = false,
): number | null {
  if (key === 'Home') return limits.min;
  if (key === 'End') return limits.max;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return null;
  const direction = (key === 'ArrowRight' ? 1 : -1) * (id === 'library' ? 1 : -1);
  const next = (Number.isFinite(current) ? current : limits.min) + direction * (shift ? 40 : 10);
  return Math.max(limits.min, Math.min(limits.max, next));
}

export function panelSwipeCloses(start: { x: number; y: number }, end: { x: number; y: number }): boolean {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  return Number.isFinite(dx) && Number.isFinite(dy) && dy >= 60 && dy > Math.abs(dx);
}
