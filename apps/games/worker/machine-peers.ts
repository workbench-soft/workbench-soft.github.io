import type { Command } from '../src/shared/machine-commands.ts';
import type { Participant } from './machine-member-capability.ts';
import { consumeEdit } from './machine-rate-limit.ts';
import { activePeer, revokePeer, removeInactiveMembers, allowPeerFrame, type Peer } from './machine-peer-access.ts';

import { acknowledgeFrame } from './machine-frame-window.ts';

export class MachinePeers {
  constructor(private readonly ctx: DurableObjectState) {}

  sockets() {
    return this.ctx.getWebSockets().filter(activePeer);
  }

  accept(server: WebSocket, member?: Participant, frameAck = false) {
    this.ctx.acceptWebSocket(server);
    const id = crypto.randomUUID();
    const frameWindow = frameAck ? { sent: 0, acknowledged: 0 } : undefined;
    server.serializeAttachment({ id, last: 0, cursor: 0, member, frameWindow } satisfies Peer);
    server.send(JSON.stringify({ t: 'welcome', id, member, frameAck }));
  }

  actorId(ws: WebSocket): string | undefined {
    return (ws.deserializeAttachment() as Peer).member?.participantId;
  }

  prune(members: Participant[]) {
    removeInactiveMembers(this.sockets(), members);
  }

  revoke(participantId: string) {
    for (const ws of this.sockets()) if (this.actorId(ws) === participantId) revokePeer(ws);
  }

  parse(ws: WebSocket, raw: string | ArrayBuffer): Command | undefined {
    if (!activePeer(ws)) return;
    if (typeof raw !== 'string' || raw.length > 4096) return;
    let msg: Command;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object' || typeof msg.t !== 'string') return;
    const peer = ws.deserializeAttachment() as Peer;
    if (msg.t === 'frame-ack') {
      if (peer.frameWindow && acknowledgeFrame(peer.frameWindow, 'count' in msg ? msg.count : undefined))
        ws.serializeAttachment(peer);
      return;
    }
    const now = Date.now();
    if (msg.t === 'cursor') {
      if (
        now - peer.cursor < 80 ||
        !Number.isFinite(msg.x) ||
        !Number.isFinite(msg.y) ||
        Math.abs(msg.x ?? 0) > 16384 ||
        Math.abs(msg.y ?? 0) > 16384
      )
        return;
      peer.cursor = now;
      ws.serializeAttachment(peer);
      this.broadcast({ t: 'cursor', id: peer.id, x: msg.x, y: msg.y }, ws);
      return;
    }
    if (peer.member?.role === 'viewer') {
      this.send({ t: 'notice', message: 'View-only member cannot edit.' }, ws);
      return;
    }
    if (!consumeEdit(peer, now)) {
      ws.send(JSON.stringify({ t: 'notice', message: 'Please wait for the previous edit.' }));
      return;
    }
    ws.serializeAttachment(peer);
    return msg;
  }

  announce() {
    this.broadcast({ t: 'peers', count: this.sockets().length });
  }

  send(value: unknown, ws?: WebSocket) {
    if (!ws) this.broadcast(value);
    else if (activePeer(ws)) ws.send(JSON.stringify(value));
  }

  disconnect(ws: WebSocket) {
    const peer = ws.deserializeAttachment() as Peer;
    const others = this.sockets().filter((s) => s !== ws);
    this.broadcast({ t: 'leave', id: peer.id }, ws);
    this.broadcast({ t: 'peers', count: others.length }, ws);
    return others.length;
  }

  broadcast(value: unknown, except?: WebSocket) {
    const text = JSON.stringify(value);
    const frame = !!value && typeof value === 'object' && 't' in value && value.t === 'frame';
    for (const ws of this.sockets()) {
      if (ws !== except) {
        try {
          if (!frame || allowPeerFrame(ws)) ws.send(text);
        } catch {
          ws.close(1011, 'Socket unavailable');
        }
      }
    }
  }
}
