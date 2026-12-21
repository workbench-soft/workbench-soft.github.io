import { afterEach, describe, expect, it, vi } from 'vitest';
import { replayFixture } from '../shared/machine-replay-fixture.ts';
import type { ReplayIndex } from '../shared/machine-replay-index.ts';
import { replayFramePair, replayPose } from '../shared/machine-replay-seek.ts';
import { rapierLoaded } from '../shared/spatial/rapier-load.ts';

afterEach(() => vi.unstubAllGlobals());

describe('replay worker physics', () => {
  it('loads Rapier only for a spatial recording and transfers its rebuilt samples', async () => {
    const port = new EventTarget();
    const postMessage =
      vi.fn<(message: { t: string; index?: ReplayIndex }, options: StructuredSerializeOptions) => void>();
    vi.stubGlobal('addEventListener', port.addEventListener.bind(port));
    vi.stubGlobal('postMessage', postMessage);
    vi.stubGlobal('self', globalThis);
    await import('./replay-worker.ts');

    const planar = await replayFixture(5);
    port.dispatchEvent(new MessageEvent('message', { data: planar }));
    await vi.waitFor(() => expect(postMessage.mock.lastCall?.[0].t).toBe('ready'));
    expect(rapierLoaded()).toBe(false);

    postMessage.mockClear();
    const spatial = await replayFixture(5, [], {
      space: 'spatial',
      parts: [{ id: 'ball', kind: 'ball', x: 300, y: 100, z: 60, a: 0 }],
      links: [],
    });
    port.dispatchEvent(new MessageEvent('message', { data: spatial }));
    await vi.waitFor(() => expect(postMessage.mock.lastCall?.[0].t).toMatch(/^(ready|error)$/));
    const [reply, options] = postMessage.mock.lastCall!;
    expect(reply).toMatchObject({ t: 'ready' });
    const index = reply.index!;
    expect(rapierLoaded()).toBe(true);
    expect(Array.from(index.ticks)).toEqual([0, 4, 5]);
    const at = (tick: number) => replayPose(index, 0, replayFramePair(index, tick));
    expect(at(5).y).toBeGreaterThan(at(0).y);
    expect(options.transfer).toEqual([index.ticks.buffer, index.poses.buffer, index.signals.buffer]);
  });
});
