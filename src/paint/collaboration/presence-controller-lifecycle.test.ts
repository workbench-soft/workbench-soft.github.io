import { afterEach, describe, expect, it } from 'vitest';
import { WebsocketProvider } from 'y-websocket';
import * as Y from 'yjs';
import { connectSharedPresence } from './presence-controller';
import { identity, presenceFixture, size, testClock } from './presence-fixture';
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
