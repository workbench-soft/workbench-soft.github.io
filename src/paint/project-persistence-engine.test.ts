import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { projectHeader, validateLayer, validateProject } from './engine/project-validation';
import { runRecoveryTransaction } from './engine/recovery-transaction';

const limits = { maxPixels: 10000, maxLayers: 3, maxLayerPixels: 20000 };
const layerKey = 'a'.repeat(32);
const header = projectHeader(100, 100, [{ id: 1 }, { id: 2 }], 2);

describe('Paint typed project format validation', () => {
  it('preserves version-one headers and accepts legacy missing layer identities', () => {
    expect(header).toEqual({ format: 'workbench-paint', version: 1, width: 100, height: 100, active: 1 });
    expect(() => validateProject({ ...header, layers: [{}, { layerKey }] }, limits)).not.toThrow();
  });

  it('rejects invalid dimensions, aggregate allocation and duplicate identities', () => {
    expect(() => validateProject(null, limits)).toThrow('Invalid project');
    expect(() => validateProject({ ...header, width: 101, layers: [{}] }, limits)).toThrow('dimensions');
    expect(() => validateProject({ ...header, layers: [{}, {}, {}] }, limits)).toThrow('dimensions');
    expect(() => validateProject({ ...header, layers: [{ layerKey }, { layerKey }] }, limits)).toThrow('identity');
    expect(() => validateProject({ ...header, layers: [{ layerKey: 'invalid' }] }, limits)).toThrow('identity');
  });

  it('distinguishes portable PNG data URLs and recovery blobs', () => {
    const layer = { name: 'Layer', visible: true, locked: false, opacity: 1, blend: 'source-over' };
    const modes = new Set(['source-over']);
    const portable = { ...layer, png: 'data:image/png;base64,AA==' };
    const recovery = { ...layer, png: new Blob(['pixels'], { type: 'image/png' }) };
    expect(() => validateLayer(portable, modes, false)).not.toThrow();
    expect(() => validateLayer(recovery, modes, true)).not.toThrow();
    expect(() => validateLayer(portable, modes, true)).toThrow('Invalid layer');
    expect(() => validateLayer(recovery, modes, false)).toThrow('Invalid layer');
    expect(() => validateLayer({ ...portable, opacity: 2 }, modes, false)).toThrow('Invalid layer');
  });
});

describe('Paint typed durable recovery transaction', () => {
  it('waits for durable completion even after the action succeeds', async () => {
    let finish!: () => void;
    const done = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const tx = { done, store: { id: 1 }, abort: vi.fn() };
    const db = { transaction: vi.fn(() => tx) };
    const settled = vi.fn();
    const result = runRecoveryTransaction(db, 'readwrite', async (store) => store.id).then(settled);
    await Promise.resolve();
    expect(settled).not.toHaveBeenCalled();
    finish();
    await result;
    expect(settled).toHaveBeenCalledWith(1);
    expect(db.transaction).toHaveBeenCalledWith('drafts', 'readwrite');
  });

  it('aborts on an action failure and preserves the original error', async () => {
    let fail!: (error: Error) => void;
    const done = new Promise<void>((_resolve, reject) => {
      fail = reject;
    });
    const original = new Error('Write failed');
    const tx = { done, store: {}, abort: vi.fn(() => fail(new Error('Aborted'))) };
    await expect(
      runRecoveryTransaction({ transaction: () => tx }, 'readwrite', async () => {
        throw original;
      }),
    ).rejects.toBe(original);
    expect(tx.abort).toHaveBeenCalledOnce();
  });
});

for (const module of ['project-validation', 'recovery-transaction']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
