import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { connectSharedPresence } from './presence-controller';
import { getPresenceParticipants } from './presence-participants';
import { identity, presence, presenceFixture, size, testClock } from './presence-fixture';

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

  it('clears on visibility loss, removes listeners on dispose and never publishes after late port arrival', () => {
    const f = fixture();
    f.input.sample({ x: 30, y: 40 }, { tool: 'brush', drawing: true });
    f.visibility.visibilityState = 'hidden';
    f.visibility.dispatchEvent(new Event('visibilitychange'));
    expect(f.awareness.writes.at(-1)).toMatchObject({ cursor: null, selection: null, stroke: null });
    f.connection.dispose();
    f.connection.dispose();
    const count = f.awareness.writes.length;
    expect(f.awareness.writes.at(-1)).toBeNull();
    expect(f.awareness.listeners.size).toBe(0);
    expect(f.clock.tasks.size).toBe(0);
    expect(getPresenceParticipants(f.target).getSnapshot()).toBeNull();
    f.input.sample({ x: 50, y: 40 }, { tool: 'brush', drawing: true });
    f.clock.advance(100);
    expect(f.awareness.writes).toHaveLength(count);
    const late = fixture(false);
    late.connection.dispose();
    const total = late.awareness.writes.length;
    late.mount();
    expect(late.awareness.writes).toHaveLength(total);
  });

  it('uses actual Yjs awareness without changing the shared document or opening a transport', () => {
    const doc = new Y.Doc();
    const provider = new WebsocketProvider('ws://localhost:1234', 'presence-test', doc, {
      connect: false,
      disableBc: true,
    });
    const before = Y.encodeStateAsUpdate(doc);
    const clock = testClock();
    const connection = connectSharedPresence({
      target: new EventTarget(),
      awareness: provider.awareness,
      identity,
      size: () => size,
      scheduler: clock.scheduler,
    });
    connection.setIdentity({ name: 'Renamed', color: '#abcdef' });
    clock.advance(50);
    expect(provider.awareness.getLocalState()?.paint.user.name).toBe('Renamed');
    expect(Y.encodeStateAsUpdate(doc)).toEqual(before);
    expect(provider.ws).toBeNull();
    connection.dispose();
    provider.destroy();
    doc.destroy();
  });
});
