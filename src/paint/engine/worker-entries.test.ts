import { readFile } from 'node:fs/promises';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildPaintWorker, paintWorkerOutput, paintWorkers } from '../../../scripts/sync-paint-workers.mjs';

type Scope = { onmessage?: (event: { data: unknown }) => void; postMessage: ReturnType<typeof vi.fn> };
let scope: Scope;

beforeEach(() => {
  vi.resetModules();
  scope = { postMessage: vi.fn() };
  vi.stubGlobal('self', scope);
});
afterEach(() => vi.unstubAllGlobals());

it.each(paintWorkers)('ships the %s generated from its source', async (name) => {
  expect(await readFile(paintWorkerOutput(name), 'utf8')).toBe(await buildPaintWorker(name));
});

it('repairs a valid request and answers a malformed one with an error', async () => {
  await import('./inpaint-worker-entry.js');
  scope.onmessage!({ data: { w: 2, h: 2 } });
  expect(scope.postMessage).toHaveBeenLastCalledWith({ error: 'Local repair request is invalid.' });
  const pixels = new Uint8ClampedArray([20, 70, 160, 255, 250, 0, 0, 255, 20, 70, 160, 255]);
  const coverage = new Uint8ClampedArray(12);
  coverage[7] = 255;
  scope.onmessage!({ data: { w: 3, h: 1, pixels, coverage } });
  const [reply, options] = scope.postMessage.mock.lastCall!;
  expect(reply.result.slice(4, 8)).toEqual(new Uint8ClampedArray([20, 70, 160, 255]));
  expect(options).toEqual({ transfer: [reply.result.buffer] });
});

it('names the malformed recognition request and still serves the next one', async () => {
  await import('./smart-selection-worker-entry.js');
  scope.onmessage!({ data: { id: 4, key: 'layer', w: 0 } });
  expect(scope.postMessage).toHaveBeenLastCalledWith({ id: 4, error: 'Recognition request is invalid.' });
  scope.onmessage!({ data: { id: 5, key: 'layer', w: 1, h: 1, x: 0, y: 0, method: 'fast' } });
  await vi.waitFor(() =>
    expect(scope.postMessage).toHaveBeenLastCalledWith({ id: 5, error: 'Image data unavailable. Please retry.' }),
  );
});
