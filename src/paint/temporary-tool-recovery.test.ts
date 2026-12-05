import { describe, expect, it } from 'vitest';
import { syncTemporaryToolTransition } from './engine/temporary-tool';
import { temporaryToolFixture } from './temporary-tool-fixture';

describe('Paint temporary tool rejection and recovery', () => {
  it('does not install a return lock when permissions reject temporary entry', () => {
    const f = temporaryToolFixture({ tool: 'hand', altHeld: true });
    f.access.allowed = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.state).toMatchObject({ tool: 'hand', returnTool: null });
    expect(f.ports.setReturnTool).not.toHaveBeenCalled();
    f.state.altHeld = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.events).toEqual(['choose:transform']);
  });

  it('can retry rejected entry after a shared transaction settles while Alt stays held', () => {
    const f = temporaryToolFixture({ tool: 'smart', altHeld: true });
    f.access.allowed = false;
    syncTemporaryToolTransition(f.ports);
    f.access.allowed = true;
    expect(syncTemporaryToolTransition(f.ports)).toBe(true);
    expect(f.state).toMatchObject({ tool: 'transform', returnTool: 'smart' });
  });

  it('retains a denied return through repeated retries and restores without another key or pointer event', () => {
    const f = temporaryToolFixture({ tool: 'transform', returnTool: 'smart', altHeld: false });
    f.access.allowed = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.state).toMatchObject({ tool: 'transform', returnTool: 'smart' });
    expect(f.ports.setReturnTool).not.toHaveBeenCalled();
    f.access.allowed = true;
    expect(syncTemporaryToolTransition(f.ports)).toBe(true);
    expect(f.state).toMatchObject({ tool: 'smart', returnTool: null });
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.events).toEqual(['choose:smart', 'choose:smart', 'choose:smart', 'return:null']);
  });

  it('keeps the original destination if Alt is pressed again before a blocked return can finish', () => {
    const f = temporaryToolFixture({ tool: 'transform', returnTool: 'brush', altHeld: false });
    f.access.allowed = false;
    syncTemporaryToolTransition(f.ports);
    f.state.altHeld = true;
    f.access.allowed = true;
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.state.returnTool).toBe('brush');
    f.state.altHeld = false;
    expect(syncTemporaryToolTransition(f.ports)).toBe(true);
    expect(f.state).toMatchObject({ tool: 'brush', returnTool: null });
  });

  it('does not overwrite an explicit tool choice that has canceled the pending return', () => {
    const f = temporaryToolFixture({ tool: 'transform', returnTool: 'brush', altHeld: false });
    f.access.allowed = false;
    syncTemporaryToolTransition(f.ports);
    Object.assign(f.state, { tool: 'eyedropper', returnTool: null });
    f.access.allowed = true;
    expect(syncTemporaryToolTransition(f.ports)).toBe(false);
    expect(f.state.tool).toBe('eyedropper');
    expect(f.events).toEqual(['choose:brush']);
  });
});
