import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { runInpaint } from './engine/inpaint-workflow';

const options = { mode: 'texture', prompt: '', blend: 'strong', disabled: false, geminiAvailable: false, local: false };
function fixture() {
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
    seamRadius: vi.fn(() => 0),
    matchSeam: vi.fn(() => generated),
    imageData: (data: Uint8ClampedArray<ArrayBuffer>, width: number, height: number) =>
      ({ data, width, height }) as ImageData,
  };
  const ports = {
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
    generation,
    commit: vi.fn(() => {
      events.push('commit');
    }),
    complete: vi.fn(() => {
      events.push('complete');
    }),
  };
  return { ports, target, state, source, events, original, pixels, selection };
}

describe('Paint inpaint workflow', () => {
  it('settles history, snapshots once and commits a bounded feathered patch before completion', async () => {
    const f = fixture();
    await runInpaint(options, f.ports);
    expect(f.events).toEqual(['settle', 'snapshot', 'generate', 'commit', 'complete']);
    expect(f.ports.generation.local).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.any(AbortSignal),
      true,
      'strong',
    );
    expect(f.ports.commit).toHaveBeenCalledWith(
      f.state,
      { data: new Uint8ClampedArray([55, 65, 75, 255, 200, 210, 220, 255]) },
      { left: 1, top: 0, width: 2, height: 1 },
    );
    expect([...f.original]).toEqual([10, 20, 30, 255, 40, 50, 60, 255]);
    expect(f.ports.request.current()).toBeNull();
    expect(f.ports.request.busy.mock.calls).toEqual([[true], [false]]);
    expect(f.ports.complete).toHaveBeenCalledWith(false);
    expect(f.ports.generation.fetch).not.toHaveBeenCalled();
  });

  it('does not start with missing selection or a disabled action', async () => {
    const f = fixture();
    f.ports.hasSelection.mockReturnValue(false);
    await runInpaint(options, f.ports);
    expect(f.ports.status).toHaveBeenCalledWith('Paint a mask first.');
    await runInpaint({ ...options, disabled: true }, f.ports);
    expect(f.ports.snapshot).not.toHaveBeenCalled();
    expect(f.ports.request.busy).not.toHaveBeenCalled();
  });

  it.each([{ local: false }, { geminiAvailable: false }, { prompt: '   ' }])(
    'keeps private Gemini gated before capture: %j',
    async (patch) => {
      const f = fixture();
      await runInpaint(
        { ...options, mode: 'gemini', prompt: 'repair', local: true, geminiAvailable: true, ...patch },
        f.ports,
      );
      expect(f.ports.snapshot).not.toHaveBeenCalled();
      expect(f.ports.generation.fetch).not.toHaveBeenCalled();
      expect(f.ports.request.current()).toBeNull();
    },
  );

  it('discards a cancelled local result without changing pixels or history', async () => {
    const f = fixture();
    f.ports.generation.local.mockImplementationOnce(async () => {
      f.ports.request.current()!.abort();
      return f.source;
    });
    await runInpaint(options, f.ports);
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.complete).not.toHaveBeenCalled();
    expect(f.ports.request.error).not.toHaveBeenCalled();
    expect(f.ports.request.current()).toBeNull();
  });

  it('cannot clear a newer request or publish stale failures', async () => {
    const f = fixture();
    const replacement = new AbortController();
    f.ports.generation.local.mockImplementationOnce(async () => {
      f.ports.request.set(replacement);
      throw Error('obsolete failure');
    });
    await runInpaint(options, f.ports);
    expect(f.ports.request.current()).toBe(replacement);
    expect(f.ports.request.busy.mock.calls).toEqual([[true]]);
    expect(f.ports.request.error).not.toHaveBeenCalled();
    expect(f.ports.commit).not.toHaveBeenCalled();
  });

  it.each(['layer', 'pixels', 'selection'])('rejects a changed %s before applying generated pixels', async (change) => {
    const f = fixture();
    f.ports.generation.local.mockImplementationOnce(async () => {
      if (change === 'layer') f.target.layers = [{ id: 1 }];
      else if (change === 'pixels') f.target.pixels = new Uint8ClampedArray(12).fill(1);
      else f.target.selection = new Uint8ClampedArray(12);
      return f.source;
    });
    await runInpaint(options, f.ports);
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.request.error).toHaveBeenCalledWith('The image or selection changed. Generate again.');
    expect(f.ports.request.current()).toBeNull();
  });

  it('reports generation failure and releases the request without creating history', async () => {
    const f = fixture();
    f.ports.generation.local.mockRejectedValueOnce(Error('worker failed'));
    await runInpaint(options, f.ports);
    expect(f.ports.request.error).toHaveBeenCalledWith('worker failed');
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.request.current()).toBeNull();
    expect(f.ports.request.busy).toHaveBeenLastCalledWith(false);
  });

  it.each(['inpaint-region', 'inpaint-generation', 'inpaint-workflow'])(
    'keeps %s standalone runtime synchronized',
    (module) => {
      const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
      const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
      const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
      const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
      expect(compile(runtime)).toBe(compile(source));
    },
  );
});
