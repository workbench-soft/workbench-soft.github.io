import { describe, expect, it, vi } from 'vitest';
import { calculateColorScopes } from '../engine/color-correction-scopes';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { fullScopeAvailable, startFullScopeRequest, type FullScopeSource } from './color-correction-full-scope-request';
import type { ScopeResult } from './color-correction-scope-job';

const result = calculateColorScopes({ width: 1, height: 1, pixels: Uint8ClampedArray.of(255, 255, 255, 255) });
const view = { settings: defaultAdvancedCorrection(), enabled: true };
const flush = async () => {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
};

function fixture() {
  let resolve!: (result: ScopeResult) => void;
  let reject!: (error: Error) => void;
  const pending = new Promise<ScopeResult>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  const source = {
    width: 4000,
    height: 2000,
    measure: vi.fn((_view: typeof view, _signal: AbortSignal) => pending),
  } satisfies FullScopeSource;
  const publish = vi.fn();
  return { source, publish, resolve, reject };
}

describe('P25 explicit full-size scope request', () => {
  it('admits only an available, bounded session capability', () => {
    const { source } = fixture();
    expect(fullScopeAvailable(source)).toBe(true);
    for (const size of [{ width: 0 }, { width: 8193 }, { height: 2001 }, { width: 1.5 }, { height: NaN }]) {
      expect(fullScopeAvailable({ ...source, ...size })).toBe(false);
    }
    expect(fullScopeAvailable(undefined)).toBe(false);
  });

  it('publishes exactly one admitted result from the captured view', async () => {
    const f = fixture();
    startFullScopeRequest(f.source, view, f.publish);
    await flush();
    expect(f.source.measure).toHaveBeenCalledExactlyOnceWith(view, expect.any(AbortSignal));
    f.resolve(result);
    await flush();
    expect(f.publish).toHaveBeenCalledExactlyOnceWith(result);
  });

  it('never dispatches work cancelled in the same turn', async () => {
    const f = fixture();
    startFullScopeRequest(f.source, view, f.publish)();
    await flush();
    expect(f.source.measure).not.toHaveBeenCalled();
    expect(f.publish).not.toHaveBeenCalled();
  });

  it.each(['resolve', 'reject'] as const)('aborts running work and suppresses its late %s', async (outcome) => {
    const f = fixture();
    const cancel = startFullScopeRequest(f.source, view, f.publish);
    await flush();
    const signal = f.source.measure.mock.calls[0]?.[1];
    cancel();
    expect(signal?.aborted).toBe(true);
    if (outcome === 'resolve') f.resolve(result);
    else f.reject(new Error('late error'));
    await flush();
    expect(f.publish).not.toHaveBeenCalled();
  });

  it('cannot clear a newer request after supersession', async () => {
    const a = fixture();
    const b = fixture();
    const cancel = startFullScopeRequest(a.source, view, a.publish);
    await flush();
    cancel();
    startFullScopeRequest(b.source, view, b.publish);
    await flush();
    b.resolve(result);
    a.resolve({ ...result, coveredPixels: 2 });
    await flush();
    expect(a.publish).not.toHaveBeenCalled();
    expect(b.publish).toHaveBeenCalledExactlyOnceWith(result);
  });

  it('reports active failure and rejects inconsistent density totals', async () => {
    const f = fixture();
    const g = fixture();
    startFullScopeRequest(f.source, view, f.publish);
    startFullScopeRequest(g.source, view, g.publish);
    await flush();
    f.reject(new Error('read failed'));
    g.resolve({ ...result, coveredPixels: 2 });
    await flush();
    expect(f.publish).toHaveBeenCalledExactlyOnceWith(null);
    expect(g.publish).toHaveBeenCalledExactlyOnceWith(null);
  });
});
