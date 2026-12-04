import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import type { WebSocketRoute } from 'playwright';
import { Room } from '../src/server/room.ts';
import { CLOSE_CODES, randomCode, type ClientMsg, type ErrorKey } from '../src/shared/protocol.ts';
import { clientMessage } from './messages.ts';
import { connectPartySocket } from './party-socket.ts';

export class PartyRoom {
  readonly code = randomCode();
  readonly path = '/games/ws/' + this.code;
  readonly errors: string[] = [];
  readonly sockets = new Map<string, WebSocketRoute>();
  readonly room: Room;
  now = Date.now();
  holdHello = false;
  reject: ErrorKey | undefined;
  private held: (() => void)[] = [];
  private seed = 7;
  constructor() {
    this.room = new Room(
      this.code,
      {
        send: (id, message) => this.sockets.get(id)?.send(JSON.stringify(message)),
        close: (id, reason) => {
          this.sockets.get(id)?.send(JSON.stringify({ t: 'error', key: reason }));
          this.sockets.get(id)?.close({ code: CLOSE_CODES[reason], reason });
        },
      },
      () => ((this.seed = (this.seed * 16807) % 2147483647) - 1) / 2147483646,
    );
  }
  connect(socket: WebSocketRoute) {
    connectPartySocket(this, socket);
  }
  joinWhenReady(join: () => void) {
    if (this.holdHello) this.held.push(join);
    else join();
  }
  release() {
    this.holdHello = false;
    for (const join of this.held.splice(0)) join();
  }
  clock() {
    return (this.now = Math.max(this.now, Date.now()));
  }
  addBots(count: number) {
    for (let index = 0; index < count; index++) {
      const id = createHash('sha256').update(`fixture-bot-${index}`).digest('hex').slice(0, 18);
      this.room.connect(id, `Guest ${index + 1}`, '#1e88e5', 'en', this.clock(), '🐶');
    }
  }
  command(id: string, message: ClientMsg) {
    this.room.message(id, clientMessage(message), this.clock());
  }
  tick() {
    const due = this.room.wakeAt();
    assert.notEqual(due, null, 'The service has a scheduled phase transition');
    this.now = Math.max(this.clock(), due!) + 1;
    this.room.alarm(this.now);
  }
  player(name: string) {
    const player = [...this.room.players.values()].find((candidate) => candidate.name === name);
    assert.ok(player, `Joined player ${name}`);
    return player.id;
  }
}
