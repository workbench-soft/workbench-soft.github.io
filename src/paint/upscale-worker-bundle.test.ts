import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { buildPaintUpscaleWorker, upscaleWorkerOutput } from '../../scripts/build-paint-upscale-worker.mjs';

describe('Paint neural worker delivery', () => {
  it('ships the canonical typed runtime in one application worker request', async () => {
    const built = await buildPaintUpscaleWorker();
    expect(await readFile(upscaleWorkerOutput, 'utf8')).toBe(built.code);
    expect(built.imports).toEqual([]);
    expect(built.inputs).toContain('src/paint/engine/upscale-runtime.ts');
    expect(built.inputs).toContain('src/paint/engine/upscale-tiles.ts');
    expect(built.code).toContain('self.onmessage');
    expect(Buffer.byteLength(built.code)).toBeLessThan(16000);
  });
});
