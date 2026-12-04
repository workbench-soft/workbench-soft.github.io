import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createRecoveryEncoder } from './engine/recovery-encoder';

describe('Paint typed recovery encoder', () => {
  it('shares compressed immutable pixels across concurrent checkpoints without losing metadata', async () => {
    const blob = new Blob(['pixels'], { type: 'image/png' });
    const toBlob = vi.fn((callback: BlobCallback) => callback(blob));
    const canvas = { toBlob } as unknown as HTMLCanvasElement;
    const encode = createRecoveryEncoder();
    const [first, second] = await Promise.all([
      encode({ canvas, id: 1, name: 'Original' }),
      encode({ canvas, id: 2, name: 'Copy' }),
    ]);
    expect(toBlob).toHaveBeenCalledOnce();
    expect(first).toEqual({ name: 'Original', png: blob });
    expect(second).toEqual({ name: 'Copy', png: blob });
  });

  it('evicts failed encodes so recovery can retry', async () => {
    const blob = new Blob(['pixels'], { type: 'image/png' });
    const toBlob = vi.fn((callback: BlobCallback) => callback(blob));
    toBlob.mockImplementationOnce((callback) => callback(null));
    const canvas = { toBlob } as unknown as HTMLCanvasElement;
    const encode = createRecoveryEncoder();
    await expect(encode({ canvas })).rejects.toThrow('Could not encode');
    await expect(encode({ canvas })).resolves.toEqual({ png: blob });
    expect(toBlob).toHaveBeenCalledTimes(2);
  });
});

for (const module of ['recovery-encoder', 'recovery-pixel-budget']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
