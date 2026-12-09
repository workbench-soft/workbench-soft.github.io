import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import type { Blueprint, Body } from '../src/shared/machine.ts';
import type { RunAck, RunCommand, RunControlView, RunReject } from '../src/shared/machine-run-control-command.ts';
import { isParticipant, type Participant } from '../src/shared/machine-participant.ts';
import type { EditAck, EditEnvelope, EditReject } from '../src/shared/machine-edit-envelope.ts';
import type { HistoryView } from '../src/shared/machine-history-command.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { Workshop } from './kinetic-profile-acceptance-http.ts';

type Snapshot = {
  rev: number;
  level: number;
  design: Blueprint;
  live: Body[];
  progress: number[];
  signals: string[];
  won: boolean;
  roomCompleted: number;
  running: boolean;
  runControl: RunControlView;
  recoveryNotice?: string;
  history?: HistoryView;
};
type FramePosition = Pick<RunControlView, 'runId' | 'tick' | 'elapsedMs' | 'controlRev'>;
const origin = 'http://127.0.0.1:8787';
// Node's native WebSocket supports explicit upgrade headers; DOM typings do not.
const Connect = WebSocket as unknown as new (url: string, options: { headers: Record<string, string> }) => WebSocket;

export function openCreditPeer(workshop: Workshop) {
  assert.match(workshop.path, /^\/games\/ws\/machine-private\/[a-f0-9]{24}$/);
  assert.ok(/^kinetic_member_v1=[a-f0-9]{64}$/.test(workshop.credential), 'Expected disposable membership');
  const socket = new Connect('ws://127.0.0.1:8787' + workshop.path + '?frameAck=1', {
    headers: { Origin: origin, Cookie: workshop.credential },
  });
  let snapshot: Snapshot | null = null;
  let count = 0;
  let member: Participant | undefined;
  let position: FramePosition | undefined;
  let frames = 0;
  let frameBytes = 0;
  let failure = '';
  let editResult: EditAck | EditReject | undefined;
  let notice = '';
  let runResult: RunAck | RunReject | undefined;
  let control: RunControlView | undefined;
  function send(command: Command | EditEnvelope | RunCommand) {
    assert.equal(socket.readyState, WebSocket.OPEN, 'Credit acceptance socket open');
    socket.send(JSON.stringify(command));
  }
  socket.addEventListener('message', (event) => {
    try {
      const message = JSON.parse(String(event.data)) as Snapshot & { t: string; count?: number };
      if (message.t === 'welcome' && 'member' in message && isParticipant(message.member)) member = message.member;
      if (message.t === 'state') snapshot = message;
      if (message.t === 'state' || message.t === 'run-state') control = message.runControl;
      if (message.t === 'run-ack' || message.t === 'run-reject') runResult = message as unknown as RunAck | RunReject;
      if (message.t === 'edit-ack' || message.t === 'edit-reject')
        editResult = message as unknown as EditAck | EditReject;
      if (message.t === 'notice' && 'message' in message && typeof message.message === 'string')
        notice = message.message;
      if (message.t === 'state' || message.t === 'peers') count = message.count ?? count;
      if (message.t === 'frame') {
        frameBytes += Buffer.byteLength(String(event.data), 'utf8');
        const frame = message as unknown as FramePosition;
        position = { runId: frame.runId, tick: frame.tick, elapsedMs: frame.elapsedMs, controlRev: frame.controlRev };
        if (++frames % 4 === 0) socket.send(JSON.stringify({ t: 'frame-ack', count: frames }));
      }
    } catch {
      failure = 'invalid message';
      socket.close();
    }
  });
  socket.addEventListener('error', () => (failure = 'upgrade or transport error'));
  socket.addEventListener('close', (event) => (failure ||= 'closed (' + event.code + ')'));
  return {
    read: () => {
      const replies = { editResult, notice, runResult, control };
      return { snapshot, count, failure, position, member, frames, frameBytes, ...replies };
    },
    send,
    close: () => socket.close(),
  };
}

type Peer = ReturnType<typeof openCreditPeer>;
export async function waitForCreditPeer(
  peer: Peer,
  check: (snapshot: Snapshot, count: number) => boolean,
  label: string,
) {
  const deadline = Date.now() + 20000;
  do {
    const { snapshot, count, failure } = peer.read();
    assert.ok(!failure, 'Credit acceptance socket failed: ' + label + ' (' + failure + ')');
    if (snapshot && check(snapshot, count)) return snapshot;
    await delay(100);
  } while (Date.now() < deadline);
  throw Error('Credit acceptance timed out: ' + label);
}
