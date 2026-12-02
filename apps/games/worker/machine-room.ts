import { DurableObject } from 'cloudflare:workers';
import {
  bodies,
  isPart,
  LIMIT,
  PARTS,
  seed,
  type Blueprint,
  type Body,
  type Link,
  type Part,
} from '../src/shared/machine.ts';
import { LEVELS, locked, levelBlueprint, partBudget, reached, usedParts } from '../src/shared/machine-levels.ts';
import { step } from '../src/shared/machine-physics.ts';

type Peer = { id: string; last: number; cursor: number };
type Command = {
  t: string;
  part?: Part;
  id?: string;
  from?: string;
  to?: string;
  x?: number;
  y?: number;
  level?: number;
};

export class MachineRoom extends DurableObject<Env> {
  private design: Blueprint = levelBlueprint(0);
  private live: Body[] = [];
  private running = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private frame = 0;
  private rev = 0;
  private started = 0;
  private level = 0;
  private won = false;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    void ctx.blockConcurrencyWhile(async () => {
      this.design = (await ctx.storage.get<Blueprint>('design')) ?? levelBlueprint(0);
      this.live = bodies(this.design);
      this.rev = (await ctx.storage.get<number>('rev')) ?? 0;
      this.level = (await ctx.storage.get<number>('level')) ?? 0;
      this.won = (await ctx.storage.get<boolean>('won')) ?? false;
    });
  }

  async fetch(): Promise<Response> {
    if (this.ctx.getWebSockets().length >= 12) return new Response('Room full', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    const id = crypto.randomUUID();
    server.serializeAttachment({ id, last: 0, cursor: 0 } satisfies Peer);
    server.send(JSON.stringify({ t: 'welcome', id }));
    this.sendState(server);
    this.broadcast({ t: 'peers', count: this.ctx.getWebSockets().length });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    if (typeof raw !== 'string' || raw.length > 4096) return;
    let msg: Command;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object' || typeof msg.t !== 'string') return;
    const peer = ws.deserializeAttachment() as Peer;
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
    if (now - peer.last < 35) {
      ws.send(JSON.stringify({ t: 'notice', message: 'Please wait for the previous edit.' }));
      return;
    }
    peer.last = now;
    ws.serializeAttachment(peer);
    if (
      msg.t === 'level' &&
      typeof msg.level === 'number' &&
      Number.isInteger(msg.level) &&
      msg.level >= -1 &&
      msg.level < LEVELS.length
    ) {
      this.stop();
      this.level = msg.level;
      this.won = false;
      this.design = this.level < 0 ? seed() : levelBlueprint(this.level);
      this.live = bodies(this.design);
      await this.ctx.storage.put({ design: this.design, level: this.level, won: this.won, rev: ++this.rev });
      this.sendState();
      return;
    }
    if (msg.t === 'play') {
      if (this.won) {
        this.won = false;
        this.live = bodies(this.design);
        await this.ctx.storage.put('won', false);
      }
      this.play();
      this.sendState();
      return;
    }
    if (msg.t === 'pause' || msg.t === 'reset') {
      this.stop();
      if (msg.t === 'reset') {
        this.live = bodies(this.design);
        this.won = false;
        await this.ctx.storage.put('won', false);
      }
      this.sendState();
      return;
    }
    if (this.running) {
      this.sendState(ws);
      return;
    }
    const parts = this.design.parts;
    const links = this.design.links;
    let changed = false;
    if ((msg.t === 'put' || msg.t === 'edit') && isPart(msg.part) && !locked(msg.part.id)) {
      const index = parts.findIndex((p) => p.id === msg.part?.id);
      if (index >= 0 && (msg.t === 'put' || parts[index].kind === msg.part.kind)) {
        parts[index] = { id: msg.part.id, kind: msg.part.kind, x: msg.part.x, y: msg.part.y, a: msg.part.a };
        changed = true;
      } else if (index < 0 && msg.t === 'put' && usedParts(parts) < partBudget(this.level)) {
        parts.push({ id: msg.part.id, kind: msg.part.kind, x: msg.part.x, y: msg.part.y, a: msg.part.a });
        changed = true;
      }
    } else if (msg.t === 'delete' && typeof msg.id === 'string' && !locked(msg.id)) {
      this.design.parts = parts.filter((p) => p.id !== msg.id);
      this.design.links = links.filter((l) => l.from !== msg.id && l.to !== msg.id && l.id !== msg.id);
      changed = this.design.parts.length !== parts.length || this.design.links.length !== links.length;
    } else if (msg.t === 'link' && links.length < LIMIT) {
      const a = parts.find((p) => p.id === msg.from);
      const b = parts.find((p) => p.id === msg.to);
      if (
        a &&
        b &&
        a !== b &&
        (!PARTS[a.kind].fixed || !PARTS[b.kind].fixed) &&
        !links.some((l) => (l.from === a.id && l.to === b.id) || (l.from === b.id && l.to === a.id))
      ) {
        const link: Link = {
          id: crypto.randomUUID(),
          from: a.id,
          to: b.id,
          length: Math.max(12, Math.hypot(a.x - b.x, a.y - b.y)),
        };
        links.push(link);
        changed = true;
      }
    }
    if (changed) {
      this.live = bodies(this.design);
      this.rev++;
      this.won = false;
      await this.ctx.storage.put({ design: this.design, rev: this.rev, won: false });
      this.sendState();
    } else {
      ws.send(
        JSON.stringify({ t: 'notice', message: 'Edit not applied: check the part limit, selection or connection.' }),
      );
      this.sendState(ws);
    }
  }

  webSocketClose(ws: WebSocket): void {
    this.disconnect(ws);
  }

  webSocketError(ws: WebSocket): void {
    this.disconnect(ws);
  }

  private disconnect(ws: WebSocket) {
    const peer = ws.deserializeAttachment() as Peer;
    const others = this.ctx.getWebSockets().filter((s) => s !== ws && s.readyState === 1);
    this.broadcast({ t: 'leave', id: peer.id }, ws);
    this.broadcast({ t: 'peers', count: others.length }, ws);
    if (!others.length) this.stop();
  }

  private broadcast(value: unknown, except?: WebSocket) {
    const text = JSON.stringify(value);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws !== except && ws.readyState === 1) {
        try {
          ws.send(text);
        } catch {
          ws.close(1011, 'Socket unavailable');
        }
      }
    }
  }

  private sendState(ws?: WebSocket) {
    const value = {
      t: 'state',
      design: this.design,
      live: this.live,
      rev: this.rev,
      level: this.level,
      won: this.won,
      running: this.running,
      count: this.ctx.getWebSockets().length,
    };
    if (ws) ws.send(JSON.stringify(value));
    else this.broadcast(value);
  }

  private play() {
    if (this.running) return;
    this.running = true;
    this.started = Date.now();
    this.timer = setInterval(() => {
      if (Date.now() - this.started > 120000 || !this.ctx.getWebSockets().some((ws) => ws.readyState === 1)) {
        this.stop();
        this.sendState();
        return;
      }
      // Fixed simulation step, independent of client frame rate. Send only transforms, at 15 Hz.
      for (let i = 0; i < 4; i++) {
        step(this.live, this.design.links);
        if (reached(this.level, this.live)) {
          this.won = true;
          this.stop();
          void this.ctx.storage.put('won', true);
          this.sendState();
          return;
        }
      }
      this.broadcast({
        t: 'frame',
        frame: ++this.frame,
        live: this.live
          .filter((b) => !PARTS[b.kind].fixed || b.kind === 'wheel' || b.kind === 'paddle')
          .map((b) => [b.id, Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, Math.round(b.a * 1000) / 1000]),
      });
    }, 1000 / 15);
  }

  private stop() {
    clearInterval(this.timer);
    this.timer = null;
    this.running = false;
  }
}
