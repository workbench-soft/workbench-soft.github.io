import { vi } from 'vitest';
import { generateInpaintRegion } from './engine/inpaint-generation';

export const options = {
  mode: 'texture',
  prompt: '',
  blend: 'strong',
  disabled: false,
  geminiAvailable: false,
  local: false,
};
export function fixture() {
  let controller: AbortController | null = null;
  const events: string[] = [];
  const source = {} as HTMLCanvasElement;
  const state = { activeId: 1, layers: [{ id: 1 }], width: 3, height: 1 };
  const pixels = { width: 3, height: 1, data: new Uint8ClampedArray(12) } as ImageData;
  const selection = { ...pixels, data: new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 128, 0, 0, 0, 255]) } as ImageData;
  const target = { ...state, pixels: pixels.data, selection: selection.data, selected: true, editable: true };
  const original = new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 255]);
  const generated = new Uint8ClampedArray([100, 110, 120, 255, 200, 210, 220, 255]);
  const originalContext = {
    getImageData: vi.fn(() => ({ data: original.slice() })),
  } as unknown as CanvasRenderingContext2D;
  const generation = {
    makeCanvas: vi.fn(
      () =>
        ({
          width: 0,
          height: 0,
          getContext: () => ({ drawImage: vi.fn(), getImageData: () => ({ data: generated }) }),
        }) as unknown as HTMLCanvasElement,
    ),
    fetch: vi.fn(async () => Response.json({})),
    decode: vi.fn(async () => ({}) as HTMLImageElement),
    local: vi.fn(async () => {
      events.push('generate');
      return source;
    }),
    loadSeam: vi.fn(async () => ({ seamRadius: () => 0, matchSeam: () => generated })),
    imageData: (data: Uint8ClampedArray<ArrayBuffer>, width: number, height: number) =>
      ({ data, width, height }) as ImageData,
  };
  const ports = {
    ownerDocument: {} as Document,
    busy: () => Boolean(controller),
    hasSelection: vi.fn(() => true),
    request: {
      current: () => controller,
      set: (next: AbortController | null) => {
        controller = next;
      },
      busy: vi.fn(),
      error: vi.fn(),
    },
    status: vi.fn(),
    settle: () => {
      events.push('settle');
    },
    snapshot: vi.fn(() => {
      events.push('snapshot');
      return { state, pixels, selection, coverage: selection.data, source, mask: source };
    }),
    target: () => target,
    context: () => originalContext,
    generate: vi.fn(generateInpaintRegion),
    generation,
    commit: vi.fn(() => {
      events.push('commit');
    }),
    review: vi.fn(async () => true),
    complete: vi.fn(() => {
      events.push('complete');
    }),
  };
  return { ports, target, state, source, events, original, pixels, selection };
}
