import { vi } from 'vitest';
import type { TransformLayer, TransformSources } from './engine/transform-command-types';
import type { DirtyRegion } from './engine/dirty-region';

export function transformLayer(id: number, alpha: number): TransformLayer {
  return {
    id,
    visible: true,
    locked: false,
    opacity: 1,
    canvas: {
      width: 100,
      height: 100,
      getContext: () => ({ getImageData: () => ({ data: [0, 0, 0, alpha] }) }),
    } as unknown as HTMLCanvasElement,
  };
}

export function transformCommandFixture() {
  const layers = [transformLayer(1, 255), transformLayer(2, 0)];
  let activeId = 2;
  const bounds = { x: 10, y: 20, w: 40, h: 30 };
  const active = () => layers.find((layer) => layer.id === activeId)!;
  const sources = {
    active,
    layers: () => layers,
    editable: vi.fn(() => {
      const layer = active();
      return layer.visible && !layer.locked;
    }),
    selection: vi.fn((): ReturnType<TransformSources['selection']> => ({ selected: false, bounds: null })),
    frame: vi.fn((): DirtyRegion | null => bounds),
    bounds: vi.fn((_canvas: HTMLCanvasElement): DirtyRegion | null => bounds),
    returnSource: vi.fn((): number | null => 7),
    select: vi.fn((id: number) => {
      activeId = id;
    }),
    say: vi.fn(),
  };
  const state = {
    tool: 'transform',
    canvasTarget: true,
    gesture: false,
    touching: false,
    space: false,
    recognizing: false,
    loading: false,
    autoSelect: true,
    width: 100,
    height: 80,
  };
  return { layers, bounds, sources, state };
}
