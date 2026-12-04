import { afterEach, describe, expect, it, vi } from 'vitest';
import { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';
import { ORDINARY_MESSAGE_LIMIT, TRANSLATION_MESSAGE_LIMIT } from './machine-peer-message.ts';
import { TRANSLATE_ACTOR, richTranslationParts, translationEnvelope } from './machine-translate-fixture.ts';
import { GROUP_OPERATIONS, groupAction } from './machine-group-fixture.ts';

function peer(role: 'editor' | 'viewer' = 'editor') {
  let state: Peer = {
    id: 'socket',
    last: 1000,
    cursor: 0,
    tokens: 8,
    member: { participantId: TRANSLATE_ACTOR, role },
  };
  const send = vi.fn<(value: string) => void>();
  const ws = {
    readyState: 1,
    deserializeAttachment: () => structuredClone(state),
    serializeAttachment: (next: Peer) => {
      state = structuredClone(next);
    },
    send,
  } as unknown as WebSocket;
  const peers = new MachinePeers({ getWebSockets: () => [ws] } as unknown as DurableObjectState);
  return { peers, ws, send, state: () => state };
}

afterEach(() => vi.restoreAllMocks());

describe('Bounded peer parsing work', () => {
  it('charges invalid large payloads before parsing and stops parsing when the existing quota is exhausted', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const { peers, ws, state } = peer();
    const parse = vi.spyOn(JSON, 'parse');
    const invalid = '{' + ' '.repeat(ORDINARY_MESSAGE_LIMIT);
    for (let i = 0; i < 8; i++) expect(peers.parse(ws, invalid)).toBeUndefined();
    expect(parse).toHaveBeenCalledTimes(8);
    expect(state().tokens).toBe(0);
    expect(peers.parse(ws, invalid)).toBeUndefined();
    expect(parse).toHaveBeenCalledTimes(8);
  });

  it.each(['translate-parts', ...GROUP_OPERATIONS] as const)(
    'charges %s once and refuses viewer payloads before parsing',
    (operation) => {
      vi.spyOn(Date, 'now').mockReturnValue(1000);
      const viewer = peer('viewer');
      const editor = peer();
      const parts = richTranslationParts(),
        envelope = translationEnvelope(parts, 5);
      if (operation !== 'translate-parts') envelope.edit = groupAction(operation, parts);
      const raw = JSON.stringify(envelope);
      const parse = vi.spyOn(JSON, 'parse');
      expect(viewer.peers.parse(viewer.ws, raw)).toBeUndefined();
      expect(parse).not.toHaveBeenCalled();
      expect(viewer.state().tokens).toBe(8);
      expect(editor.peers.parse(editor.ws, raw)).toMatchObject({ t: 'edit-command' });
      expect(editor.state().tokens).toBe(7);
      expect(parse).toHaveBeenCalledTimes(1);
    },
  );

  it('keeps ordinary cursor semantics and charges an ordinary edit once', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const viewer = peer('viewer');
    const editor = peer();
    expect(viewer.peers.parse(viewer.ws, JSON.stringify({ t: 'cursor', x: 0, y: 0 }))).toBeUndefined();
    expect(viewer.state()).toMatchObject({ tokens: 8, cursor: 1000 });
    expect(viewer.send).not.toHaveBeenCalled();
    expect(editor.peers.parse(editor.ws, JSON.stringify({ t: 'delete', id: 'part-0' }))).toEqual({
      t: 'delete',
      id: 'part-0',
    });
    expect(editor.state().tokens).toBe(7);
  });

  it('rejects inputs above the absolute ceiling without parsing or allocating quota work', () => {
    const { peers, ws, state } = peer();
    const parse = vi.spyOn(JSON, 'parse');
    expect(peers.parse(ws, ' '.repeat(TRANSLATION_MESSAGE_LIMIT + 1))).toBeUndefined();
    expect(parse).not.toHaveBeenCalled();
    expect(state().tokens).toBe(8);
  });
});
