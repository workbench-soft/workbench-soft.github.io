import { DurableObject } from 'cloudflare:workers';
import * as Y from 'yjs';
import type { Env } from './env';
import { fail } from './errors';
import { Store } from './store';
import { Queue } from './queue';
import { Peers } from './peers';
import { roomRequest } from './room-request';
import { maintain, scheduleMaintenance } from './maintenance';
import type { MemberRecord, RoomRecord } from './record';
import { validateDocument } from './schema';
import { validateV2 } from './schema-v2';
import { validateV3 } from './schema-v3';
import { roomInfo, roomState } from './room-response';

export class PaintRoom extends DurableObject<Env> {
  record: RoomRecord | null = null;
  doc = new Y.Doc();
  readonly store: Store;
  readonly peers: Peers;
  private readonly queue = new Queue();
  private unavailable = false;
  constructor(
    public readonly ctx: DurableObjectState<{}>,
    public readonly env: Env,
  ) {
    super(ctx, env);
    this.store = new Store(ctx.storage);
    this.peers = new Peers(this);
    void ctx.blockConcurrencyWhile(() => this.reload());
  }
  async reload() {
    try {
      const next = await this.store.load();
      if (next.record?.initialized && !next.record.deleted) {
        if (next.record.documentVersion === 3) validateV3(next.doc, next.record.assets, next.record.epoch!);
        else if (next.record.documentVersion === 2) validateV2(next.doc, next.record.assets, next.record.epoch!);
        else validateDocument(next.doc, next.record.assets);
      }
      this.doc.destroy();
      this.doc = next.doc;
      this.record = next.record;
      this.unavailable = false;
      this.peers.prune();
    } catch (error) {
      this.unavailable = true;
      throw error;
    }
  }
  required() {
    if (this.unavailable) fail(503, 'storage-unavailable');
    if (!this.record || this.record.deleted) fail(403, 'access-denied');
    return this.record;
  }
  async save(record: RoomRecord) {
    try {
      await this.store.save(record);
      this.record = record;
    } catch (error) {
      await this.reload();
      throw error;
    }
  }
  info(member: MemberRecord, status = 200) {
    return roomInfo(this, member, status);
  }
  state(member: MemberRecord) {
    return roomState(this, member);
  }
  schedule() {
    return scheduleMaintenance(this);
  }
  fetch(request: Request): Promise<Response> {
    return this.queue.run(() => roomRequest(this, request, this.unavailable));
  }
  webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    return this.queue.run(() => this.peers.message(ws, raw));
  }
  webSocketClose(ws: WebSocket) {
    try {
      ws.close();
    } catch {}
    this.peers.closed(ws);
  }
  webSocketError(ws: WebSocket) {
    try {
      ws.close(1011, 'Connection unavailable');
    } catch {}
    this.peers.closed(ws);
  }
  alarm() {
    return this.queue.run(() => maintain(this));
  }
}
