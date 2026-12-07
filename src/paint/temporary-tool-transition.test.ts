import { describe, expect, it } from 'vitest';
import { syncTemporaryToolTransition, temporaryToolTransition } from './engine/temporary-tool';
import { temporaryToolFixture } from './temporary-tool-fixture';

describe('Paint temporary tool transitions', () => {
  it('plans without mutating the supplied state', () => {
    const f = temporaryToolFixture({ tool: 'smart', altHeld: true });
    const state = Object.freeze({ ...f.state });
    expect(temporaryToolTransition(state)).toEqual({ tool: 'transform', returnTool: 'smart' });
    expect(state).toEqual(f.state);
  });

  it('switches Smart to Move and restores Smart without replacing the last explicit tool', () => {
    const f = temporaryToolFixture({ tool: 'smart', lastNonMoveTool: 'smart', altHeld: true });
    expect(syncTemporaryToolTransition(f.ports)).toBe(true);
    expect(f.state).toMatchObject({ tool: 'transform', returnTool: 'smart', lastNonMoveTool: 'smart' });
    f.state.altHeld = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(true);
    expect(f.state).toMatchObject({ tool: 'smart', returnTool: null, lastNonMoveTool: 'smart' });
    expect(f.events).toEqual(['choose:transform', 'return:smart', 'choose:smart', 'return:null']);
  });

  it('temporarily reuses the last non-Move tool when Move was explicitly selected', () => {
    const f = temporaryToolFixture({ tool: 'transform', lastNonMoveTool: 'pencil', altHeld: true });
    syncTemporaryToolTransition(f.ports);
    expect(f.state).toMatchObject({ tool: 'pencil', returnTool: 'transform' });
    f.state.altHeld = false;
    syncTemporaryToolTransition(f.ports);
    expect(f.state).toMatchObject({ tool: 'transform', returnTool: null, lastNonMoveTool: 'pencil' });
  });

  it('leaves Clone Stamp active so Alt can set its anchor', () => {
    const f = temporaryToolFixture({ tool: 'clone', altHeld: true });
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.state).toMatchObject({ tool: 'clone', returnTool: null });
    expect(f.events).toEqual([]);
    f.state.altHeld = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
  });

  it('leaves Inpaint and repeated idle or held synchronization untouched', () => {
    for (const state of [
      {},
      { tool: 'inpaint', altHeld: true },
      { tool: 'transform', returnTool: 'smart', altHeld: true },
    ]) {
      const f = temporaryToolFixture(state);
      const before = { ...f.state };
      expect(syncTemporaryToolTransition(f.ports)).toBe(false);
      expect(syncTemporaryToolTransition(f.ports)).toBe(false);
      expect(f.state).toEqual(before);
      expect(f.events).toEqual([]);
    }
  });

  it.each(['gesture', 'touches'] as const)('defers entry and return while %s owns input', (blocked) => {
    const f = temporaryToolFixture({ altHeld: true, [blocked]: true });
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.events).toEqual([]);
    f.state[blocked] = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(true);
    f.state.altHeld = false;
    f.state[blocked] = true;
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.state).toMatchObject({ tool: 'transform', returnTool: 'brush' });
    f.state[blocked] = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(true);
    expect(f.state).toMatchObject({ tool: 'brush', returnTool: null });
  });
});
