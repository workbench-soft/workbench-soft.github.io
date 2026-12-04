import { vi } from 'vitest';
import { createUpscaleResultExport } from './engine/upscale-result-export';

export function resultCanvas(width = 320, height = 200) {
  return { width, height } as HTMLCanvasElement;
}

export function exportFixture() {
  const canvas = resultCanvas();
  const blob = new Blob(['png'], { type: 'image/png' });
  const ports = {
    result: vi.fn((): HTMLCanvasElement | null => canvas),
    encode: vi.fn(async (_canvas: HTMLCanvasElement): Promise<Blob | null> => blob),
    download: vi.fn(),
    status: vi.fn(),
  };
  return { canvas, blob, ports, commands: createUpscaleResultExport(ports) };
}

export function applyFixture() {
  const canvas = resultCanvas();
  const events: string[] = [];
  const before = { layers: ['original', 'drawing'], revision: Symbol('before') };
  const context = { drawImage: vi.fn(() => events.push('copy')) };
  const getContext = vi.fn((): typeof context | null => context);
  const layer = { id: 47, canvas: { ...canvas, getContext } as unknown as HTMLCanvasElement };
  type Replacement = { width: number; height: number; layers: (typeof layer)[]; activeId: number; revision: symbol };
  const ports = {
    blocked: vi.fn(() => false),
    result: vi.fn((): HTMLCanvasElement | null => canvas),
    maxPixels: 8_000_000,
    confirm: vi.fn((_message: string) => true),
    snapshot: vi.fn(() => {
      events.push('snapshot');
      return before;
    }),
    newLayer: vi.fn((_name: string, _width: number, _height: number) => {
      events.push('allocate');
      return layer;
    }),
    restore: vi.fn((_state: Replacement) => events.push('restore')),
    remember: vi.fn((_before: typeof before) => events.push('remember')),
    close: vi.fn(() => events.push('close')),
    say: vi.fn((_message: string) => events.push('say')),
    status: vi.fn(),
  };
  return { canvas, layer, before, context, getContext, events, ports };
}
