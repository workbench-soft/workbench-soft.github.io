import { vi } from 'vitest';
import type { DirtyRegion } from './engine/dirty-region';

export function maskStartFixture() {
  const calls: string[] = [];
  const effect = (name: string) =>
    vi.fn(() => {
      calls.push(name);
    });
  const gesture = { kind: 'inpaintBrush', pointerId: undefined as number | undefined };
  const bounds = { x: 10, y: 20, w: 30, h: 40 };
  const point = { x: 25, y: 35 };
  const event = { pointerId: 7 };
  const ports = {
    editable: vi.fn(() => true),
    generating: vi.fn(() => false),
    mode: vi.fn(() => 'brush'),
    bounds: vi.fn((): DirtyRegion | null => bounds),
    width: vi.fn(() => 12),
    create: vi.fn(() => {
      calls.push('create');
      return gesture;
    }),
    set: vi.fn(() => {
      calls.push(`set:${gesture.pointerId}`);
    }),
    capture: effect('capture'),
    selected: effect('selected'),
    stroke: effect('stroke'),
    paint: effect('paint'),
    say: effect('say'),
  };
  return { calls, gesture, bounds, point, event, ports };
}
