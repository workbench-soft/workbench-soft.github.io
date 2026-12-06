import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { fixture, options } from './inpaint-workflow-fixture';
import { runInpaint } from './engine/inpaint-workflow';

describe('Inpaint result confirmation', () => {
  it('does not commit or complete before explicit approval', async () => {
    const f = fixture();
    let decide!: (value: boolean) => void;
    const review = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          decide = resolve;
        }),
    );
    const pending = runInpaint(options, { ...f.ports, review });
    await vi.waitFor(() => expect(review).toHaveBeenCalledOnce());
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.complete).not.toHaveBeenCalled();
    decide(true);
    await pending;
    expect(f.ports.commit).toHaveBeenCalledOnce();
    expect(f.ports.complete).toHaveBeenCalledOnce();
  });

  it('cancels without creating history or changing pixels', async () => {
    const f = fixture();
    await runInpaint(options, { ...f.ports, review: async () => false });
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.complete).not.toHaveBeenCalled();
    expect(f.ports.request.current()).toBeNull();
  });

  it.each(['pixels', 'selection', 'layer'] as const)('rejects stale %s after approval', async (key) => {
    const f = fixture();
    await runInpaint(options, {
      ...f.ports,
      review: async () => {
        if (key === 'pixels') f.target.pixels = new Uint8ClampedArray(12).fill(1);
        else if (key === 'selection') f.target.selection = new Uint8ClampedArray(12);
        else f.target.layers = [{ id: 1 }];
        return true;
      },
    });
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.request.error).toHaveBeenCalledWith('The image or selection changed. Generate again.');
  });

  it('rejects an approval after cancellation', async () => {
    const f = fixture();
    await runInpaint(options, {
      ...f.ports,
      review: async () => {
        f.ports.request.current()?.abort();
        return true;
      },
    });
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.complete).not.toHaveBeenCalled();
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

  it.each([
    'inpaint-region',
    'inpaint-generation',
    'inpaint-workflow',
    'inpaint-preview',
    'inpaint-preview-labels',
    'inpaint-solve',
  ])(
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
