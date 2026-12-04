import { afterEach, describe, expect, it, vi } from 'vitest';
import { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';
import { RUN_ACTOR, runId } from './machine-run-control-fixture.ts';

function connection(role: 'editor' | 'viewer') {
  let state: Peer = { id: 'socket', last: 1000, tokens: 8, cursor: 0, member: { participantId: RUN_ACTOR, role } };
  const ws = {
    readyState: 1,
    deserializeAttachment: () => structuredClone(state),
    serializeAttachment: (next: Peer) => {
      state = structuredClone(next);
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
describe('Run-control admission quotas', () => {
  it.each([
    { t: 'step', expectedTick: 0 },
    { t: 'speed', speed: 2 },
  ])('charges each valid $t operation once and rejects viewers', (op) => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const raw = JSON.stringify({
      t: 'run-command',
      v: 1,
      commandId: runId(1),
      expectedRev: 5,
      expectedControlRev: 0,
      runId: null,
      op,
    });
    const editor = connection('editor'),
      viewer = connection('viewer');
    expect(viewer.peers.parse(viewer.ws, raw)).toBeUndefined();
    expect(viewer.state().tokens).toBe(8);
    for (let i = 0; i < 8; i++) expect(editor.peers.parse(editor.ws, raw)).toMatchObject({ t: 'run-command', op });
    expect(editor.state().tokens).toBe(0);
    expect(editor.peers.parse(editor.ws, raw)).toBeUndefined();
    expect(editor.ws.send).toHaveBeenLastCalledWith(expect.stringContaining('Please wait'));
  });
});
