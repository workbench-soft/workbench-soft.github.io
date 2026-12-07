import { describe, expect, it, vi } from 'vitest';
import { parsePeerMessage, BULK_EDIT_MESSAGE_LIMIT } from './machine-peer-message.ts';
import { arrange } from '../src/shared/machine-arrange-fixture.ts';
import { richTranslationParts } from './machine-translate-fixture.ts';
import { historyId } from './machine-history-fixture.ts';
import { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';

describe('Bounded arrangement wire admission', () => {
  it('admits a complete 240-part authenticated envelope, never a raw or oversized arrangement', () => {
    const edit = arrange(richTranslationParts(), { t: 'rotate', angle: 1 });
    const message = { t: 'edit-command', v: 1, commandId: historyId(1), expectedRev: 5, edit },
      raw = JSON.stringify(message);
    expect(raw.length).toBeGreaterThan(4096);
    expect(new TextEncoder().encode(raw).length).toBeLessThan(BULK_EDIT_MESSAGE_LIMIT);
    expect(parsePeerMessage(raw)).toEqual(message);
    expect(parsePeerMessage(JSON.stringify(edit))).toBeUndefined();
    expect(parsePeerMessage(' '.repeat(BULK_EDIT_MESSAGE_LIMIT + 1))).toBeUndefined();
  });
  it('charges large arrangements once and refuses viewer mutation before parsing', () => {
    const edit = arrange(richTranslationParts(), { t: 'rotate', angle: 1 }),
      raw = JSON.stringify({ t: 'edit-command', v: 1, commandId: historyId(1), expectedRev: 5, edit });
    for (const role of ['editor', 'viewer'] as const) {
      let peer: Peer = {
        id: 'socket',
        last: Date.now(),
        cursor: 0,
        tokens: 8,
        member: { participantId: historyId(2), role },
      };
      const ws = {
        readyState: 1,
        send: vi.fn<(message: string) => void>(),
        deserializeAttachment: () => peer,
        serializeAttachment: (value: Peer) => {
          peer = value;
        },
      } as unknown as WebSocket;
      const peers = new MachinePeers({ getWebSockets: () => [ws] } as unknown as DurableObjectState);
      const parse = vi.spyOn(JSON, 'parse');
      expect(peers.parse(ws, raw)?.t).toBe(role === 'viewer' ? undefined : 'edit-command');
      expect(parse).toHaveBeenCalledTimes(role === 'viewer' ? 0 : 1);
      expect(peer.tokens).toBe(role === 'viewer' ? 8 : 7);
      expect(ws.send).toHaveBeenCalledTimes(role === 'viewer' ? 1 : 0);
      parse.mockRestore();
    }
  });
});
