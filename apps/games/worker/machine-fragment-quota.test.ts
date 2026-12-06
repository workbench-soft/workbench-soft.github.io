import { afterEach, describe, expect, it, vi } from 'vitest';
import { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';
import { HISTORY_ACTOR } from './machine-history-fixture.ts';
import { ORDINARY_MESSAGE_LIMIT } from './machine-peer-message.ts';
import { fragmentDesign, fragmentId, fragmentInsert } from '../src/shared/machine-fragment-fixture.ts';

function peer(role: 'editor' | 'viewer') {
  let state: Peer = { id: 'socket', last: 1000, cursor: 0, tokens: 8, member: { participantId: HISTORY_ACTOR, role } };
  const ws = {
    readyState: 1,
    deserializeAttachment: () => structuredClone(state),
    serializeAttachment: (value: Peer) => {
      state = structuredClone(value);
    },
    send: vi.fn<(value: string) => void>(),
  } as unknown as WebSocket;
  return {
    ws,
    state: () => state,
    peers: new MachinePeers({ getWebSockets: () => [ws] } as unknown as DurableObjectState),
  };
}

afterEach(() => vi.restoreAllMocks());

describe('Fragment bulk parsing quota', () => {
  it.each(['delete-parts', 'insert-fragment'] as const)(
    'rejects large viewer %s before parsing and charges an accepted editor envelope exactly once',
    (operation) => {
      vi.spyOn(Date, 'now').mockReturnValue(1000);
      const edit = operation === 'delete-parts' ? { t: operation, bases: fragmentDesign().parts } : fragmentInsert();
      const envelope = { t: 'edit-command', v: 1, commandId: fragmentId(9999), expectedRev: 5, edit };
      const raw = JSON.stringify(envelope).padEnd(ORDINARY_MESSAGE_LIMIT + 1, ' ');
      const viewer = peer('viewer'),
        editor = peer('editor'),
        parse = vi.spyOn(JSON, 'parse');
      expect(viewer.peers.parse(viewer.ws, raw)).toBeUndefined();
      expect(parse).not.toHaveBeenCalled();
      expect(viewer.state().tokens).toBe(8);
      expect(editor.peers.parse(editor.ws, raw)).toEqual(envelope);
      expect(editor.state().tokens).toBe(7);
      expect(parse).toHaveBeenCalledTimes(1);
      for (let n = 0; n < 7; n++) expect(editor.peers.parse(editor.ws, raw)).toEqual(envelope);
      expect(editor.state().tokens).toBe(0);
      expect(editor.peers.parse(editor.ws, raw)).toBeUndefined();
      expect(parse).toHaveBeenCalledTimes(8);
    },
  );
});
