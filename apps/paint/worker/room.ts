import { DurableObject } from 'cloudflare:workers';
import * as Y from 'yjs';
import type { Env } from './env';
import { base64 } from './bytes';
import { errorResponse, fail } from './errors';
import { Store } from './store';
import { Queue } from './queue';
import { Peers } from './peers';
import { route } from './routes';
import { limitIngress, limitReservations } from './rate';
import { requestOrigin } from './origin';
import { maintain, scheduleMaintenance } from './maintenance';
import { publicMember, type MemberRecord, type RoomRecord } from './record';
import { validateDocument } from './schema';
import { validateV2 } from './schema-v2';
import type { State } from '../src/protocol';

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
        if (next.record.documentVersion === 2) validateV2(next.doc, next.record.assets, next.record.epoch!);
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
    const record = this.required();
    return Response.json(
      {
        v: 1,
        room: record.room,
        name: record.name,
        member: publicMember(member),
        initialized: record.initialized,
        revision: record.revision,
        documentVersion: record.documentVersion ?? 1,
        ...(record.documentVersion === 2 ? { epoch: record.epoch } : {}),
      },
      { status },
    );
  }
  state(member: MemberRecord): State {
    const record = this.required();
    return {
      v: 1,
      type: 'state',
      room: record.room,
      name: record.name,
      member: publicMember(member),
      revision: record.revision,
      documentVersion: record.documentVersion ?? 1,
      ...(record.documentVersion === 2 ? { epoch: record.epoch } : {}),
      update: base64(Y.encodeStateAsUpdate(this.doc)),
      durable: true,
      participants: this.peers.roster(),
    };
  }
  schedule() {
    return scheduleMaintenance(this);
  }
  fetch(request: Request): Promise<Response> {
    return this.queue.run(async () => {
      try {
        if (this.unavailable) fail(503, 'storage-unavailable');
        const url = new URL(request.url);
        if (url.hostname === 'paint-internal')
          return url.pathname === '/ingress-limit'
            ? limitIngress(this.ctx.storage)
            : limitReservations(this.ctx.storage);
        requestOrigin(request, this.env);
        return await route(this, request);
      } catch (error) {
        return errorResponse(error);
      }
    });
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
