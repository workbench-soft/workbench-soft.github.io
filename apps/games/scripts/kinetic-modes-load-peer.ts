import assert from 'node:assert/strict';
import type { Blueprint } from '../src/shared/machine.ts';
import type { ModeState } from '../src/shared/machine-mode-types.ts';

type Message = { t: string; rev?: number; design?: Blueprint; state?: ModeState; commandId?: string; code?: string };

/** One member of a load room: their identity, their last snapshot and how long each edit took to settle. */
export async function loadPeer(origin: string, room: string) {
  const path = '/games/ws/machine/' + room;
  const joined = await fetch(origin + path + '/membership', { method: 'POST', headers: { Origin: origin } });
  assert.equal(joined.status, 201);
  const headers = { Origin: origin, Cookie: joined.headers.get('set-cookie')!.split(';')[0] };
  const { participantId } = (await joined.json()) as { participantId: string };
  const sent = new Map<string, number>();
  const peer = {
    id: participantId,
    socket: undefined as WebSocket | undefined,
    rev: 0,
    design: undefined as Blueprint | undefined,
    mode: undefined as ModeState | undefined,
    accepted: 0,
    refused: 0,
    settleMs: [] as number[],
    connect,
    drop: () => peer.socket?.close(),
    busy: () => sent.size > 0,
    send: (message: object) => {
      if (peer.socket?.readyState === WebSocket.OPEN) peer.socket.send(JSON.stringify(message));
    },
    edit: (edit: object) => {
      const commandId = crypto.randomUUID();
      sent.set(commandId, performance.now());
      peer.send({ t: 'edit-command', v: 1, commandId, expectedRev: peer.rev, edit });
    },
  };

  function receive(message: Message) {
    if (message.t === 'state') {
      peer.rev = message.rev!;
      peer.design = message.design;
    }
    if (message.t === 'mode') peer.mode = message.state;
    if (message.t !== 'edit-ack' && message.t !== 'edit-reject') return;
    const started = sent.get(message.commandId!);
    if (started === undefined) return;
    sent.delete(message.commandId!);
    peer.settleMs.push(performance.now() - started);
    if (message.t === 'edit-ack') peer.accepted++;
    else peer.refused++;
  }

  async function connect() {
    sent.clear();
    // Node's WebSocket takes request headers, which a browser's does not.
    const options = { headers } as unknown as string[];
    const socket = new WebSocket(origin.replace('http', 'ws') + path, options);
    peer.socket = socket;
    socket.addEventListener('message', ({ data }) => receive(JSON.parse(String(data)) as Message));
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    peer.send({ t: 'mode-sync' });
  }

  await connect();
  return peer;
}

export type LoadPeer = Awaited<ReturnType<typeof loadPeer>>;
