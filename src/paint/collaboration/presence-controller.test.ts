import { afterEach, describe, expect, it, vi } from 'vitest';
import { presence, presenceFixture } from './presence-fixture';
import { getPresenceParticipants } from './presence-participants';

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const stop of cleanups.splice(0).reverse()) stop();
});
const fixture = (mounted = true) => {
  const f = presenceFixture(mounted);
  cleanups.push(f.connection.dispose);
  return f;
};

describe('shared presence channel', () => {
  it('coalesces pointer updates at 20Hz and immediately clears a completed stroke without trailing replay', () => {
    const f = fixture();
    const options = { tool: 'brush', drawing: true, width: 20, color: '#112233' };
    for (let x = 1; x < 30; x++) f.input.sample({ x, y: 40 }, options);
    expect(f.awareness.writes).toHaveLength(1);
    f.clock.advance(49);
    expect(f.awareness.writes).toHaveLength(1);
    f.clock.advance(1);
    expect(f.awareness.writes).toHaveLength(2);
    expect(f.awareness.writes[1]).toMatchObject({ cursor: { x: 29, y: 40 }, stroke: { tool: 'brush' } });
    f.input.sample({ x: 50, y: 40 }, options);
    f.input.end();
    expect(f.awareness.writes).toHaveLength(3);
    expect(f.awareness.writes[2]).toMatchObject({ stroke: null });
    f.clock.advance(100);
    expect(f.awareness.writes).toHaveLength(3);
  });

  it('updates participant rows only for identity/tool changes while cursors use the imperative overlay', () => {
    const f = fixture();
    const port = getPresenceParticipants(f.target);
    f.awareness.states.set(2, { paint: presence() });
    f.awareness.emit();
    const before = port.getSnapshot();
    const notify = vi.fn();
    cleanups.push(port.subscribe(notify));
    for (let x = 1; x < 20; x++) {
      f.awareness.states.set(2, { paint: presence({ cursor: { x, y: 40 } }) });
      f.awareness.emit();
    }
    expect(port.getSnapshot()).toBe(before);
    expect(notify).not.toHaveBeenCalled();
    expect(f.show).toHaveBeenLastCalledWith([expect.objectContaining({ clientId: 2, cursor: { x: 19, y: 40 } })]);
    f.awareness.states.set(2, { paint: presence({ tool: 'eraser' }) });
    f.awareness.emit();
    expect(notify).toHaveBeenCalledOnce();
  });
});
