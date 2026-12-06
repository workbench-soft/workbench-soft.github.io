import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { neuralWorkerFixture as fixture } from './neural-upscale-worker-fixture';

describe('Paint neural upscale worker transfer and progress', () => {
  it('transfers model, runtime and pixel buffers without cloning', () => {
    const { request, worker } = fixture();
    expect(worker.postMessage).toHaveBeenCalledWith(request, [
      request.pixels.buffer,
      request.bytes,
      request.runtime.wasm,
    ]);
  });

  it('transfers aliased runtime buffers only once', () => {
    const f = fixture(false);
    f.request.runtime.second = f.request.runtime.wasm;
    f.start();
    expect(f.worker.postMessage.mock.calls[0][1]).toHaveLength(3);
  });

  it('accepts status-only messages and progress across the complete fraction range', () => {
    const { events, send } = fixture();
    send({ message: 'Loading saved neural runtime…', value: undefined });
    expect(events.progress).toHaveBeenLastCalledWith('Loading saved neural runtime…', undefined);
    for (const value of [0, 0.5, 1]) {
      send({ message: 'Running', value });
      expect(events.progress).toHaveBeenLastCalledWith('Running', value);
    }
    expect(events.error).not.toHaveBeenCalled();
  });

  it('keeps expected output dimensions independent of later request changes', () => {
    const f = fixture();
    f.request.scale = 4;
    f.send({ result: f.result });
    expect(f.events.result).toHaveBeenCalledWith(f.result);
  });

  it('detaches handlers when posting fails and preserves the original failure', () => {
    const f = fixture(false);
    const failure = new Error('Data clone failed');
    f.worker.postMessage.mockImplementation(() => {
      throw failure;
    });
    expect(f.start).toThrow(failure);
    expect(f.worker.onmessage).toBeNull();
    expect(f.worker.onerror).toBeNull();
    expect(f.worker.onmessageerror).toBeNull();
  });

  it.each(['neural-upscale-worker', 'neural-upscale-protocol'])('keeps %s synchronized with TypeScript', (name) => {
    const source = readFileSync(new URL(`./engine/${name}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${name}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
