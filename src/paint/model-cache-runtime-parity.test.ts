import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { readCachedModel } from './engine/model-cache-entry';
import { model, payload, otherPayload, weightCacheFixture } from './model-weight-cache-fixture';

const modules = [
  'model-config',
  'model-response',
  'model-cache-entry',
  'model-io',
  'model-disk',
  'model-weights',
  'model-runtime',
  'model-store',
];

describe('Paint canonical model cache contracts', () => {
  it.each(modules)('keeps %s synchronized with its standalone module', (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });

  it('removes only the corrupt cache entry and downloads verified weights once', async () => {
    const f = weightCacheFixture();
    f.store.set(f.key, new Response(otherPayload));
    f.store.set(f.otherKey, new Response(otherPayload));
    expect(await readCachedModel(f.cache, f.key, model, f.api)).toBeNull();
    expect(f.cache.delete).toHaveBeenCalledExactlyOnceWith(f.key);
    expect(f.store.has(f.otherKey)).toBe(true);
    expect(new Uint8Array(await f.api.getModelBytes('video', model, null))).toEqual(payload);
    expect(new Uint8Array(await f.api.getModelBytes('video', model, null))).toEqual(payload);
    expect(f.fetch).toHaveBeenCalledOnce();
    expect(f.cache.put).toHaveBeenCalledOnce();
  });

  it('does not delete a cached response when cancellation wins during verification', async () => {
    const f = weightCacheFixture();
    f.seed();
    const controller = new AbortController();
    const reason = new DOMException('Cancelled during integrity check', 'AbortError');
    f.digest.mockImplementationOnce(async () => {
      controller.abort(reason);
      return new ArrayBuffer(32);
    });
    await expect(readCachedModel(f.cache, f.key, model, f.api, controller.signal)).rejects.toBe(reason);
    expect(f.cache.delete).not.toHaveBeenCalled();
    expect(f.store.has(f.key)).toBe(true);
    expect(f.fetch).not.toHaveBeenCalled();
  });
});
