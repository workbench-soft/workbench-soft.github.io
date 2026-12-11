import { parseInspectionCommand, INSPECTION_RESERVE } from '../src/shared/machine-inspection-protocol.ts';
import { inspectPart } from '../src/shared/machine-inspection.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import { runControlView, uncommittedVictory } from './machine-run-control-view.ts';
import { clearInspection, deliverInspection, type InspectionSubscription } from './machine-inspection-delivery.ts';
import { captureRoomReplay } from './machine-replay-capture.ts';
import { SERVER_TEXT, serverCode } from './machine-run-notices.ts';
import { FRAME_PAYLOAD_BUDGET } from './machine-frame-sender.ts';
import { readInspectionAttachment, saveInspectionAttachment } from './machine-inspection-attachment.ts';

export class MachineInspection {
  private readonly subscriptions = new Map<WebSocket, InspectionSubscription>();
  private readonly deadlines = new WeakMap<WebSocket, number>();
  restore(peers: MachinePeers) {
    for (const ws of peers.sockets()) {
      const saved = readInspectionAttachment(ws);
      if (!saved) {
        saveInspectionAttachment(ws);
        continue;
      }
      this.deadlines.set(ws, saved.next);
      if (saved.partId && saved.requestId)
        this.subscriptions.set(ws, { next: saved.next, partId: saved.partId, requestId: saved.requestId });
    }
  }
  get frameBudget() {
    return FRAME_PAYLOAD_BUDGET - (this.subscriptions.size ? INSPECTION_RESERVE : 0);
  }
  remove(ws: WebSocket) {
    const sub = this.subscriptions.get(ws);
    if (sub) {
      this.deadlines.set(ws, sub.next);
      saveInspectionAttachment(ws, { next: sub.next });
      clearInspection(sub);
    }
    this.subscriptions.delete(ws);
  }
  async handle(session: MachineRoomSession, peers: MachinePeers, ws: WebSocket, value: unknown) {
    const command = parseInspectionCommand(value);
    if (!command) return false;
    if (command.t === 'inspect-subscribe') {
      const next = this.subscriptions.get(ws)?.next ?? this.deadlines.get(ws) ?? 0;
      this.remove(ws);
      if (command.partId) {
        const sub = { requestId: command.requestId, partId: command.partId, next };
        this.subscriptions.set(ws, sub);
        saveInspectionAttachment(ws, sub);
        this.capture(session, peers, true, ws);
      }
    } else {
      try {
        const document = await captureRoomReplay(session, command);
        peers.send({ t: 'replay-result', v: 1, requestId: command.requestId, document }, ws);
      } catch (error) {
        // Known reasons keep their code; storage and other internal errors stay out of the reply.
        const code = (error instanceof Error && serverCode(error.message)) || 'replayFailed';
        const reply = { t: 'inspection-error', v: 1, requestId: command.requestId, code, message: SERVER_TEXT[code] };
        peers.send(reply, ws);
      }
    }
    return true;
  }
  capture(session: MachineRoomSession, peers: MachinePeers, force = false, target?: WebSocket) {
    if (!session.controls.available || uncommittedVictory(session) || !this.subscriptions.size) return;
    const sockets = new Set(peers.sockets()),
      control = runControlView(session),
      now = Date.now();
    const observations = new Map<string, ReturnType<typeof inspectPart>>();
    for (const [ws, sub] of this.subscriptions) {
      if (!sockets.has(ws)) {
        this.remove(ws);
        continue;
      }
      if ((target && target !== ws) || (!force && now < sub.next)) continue;
      if (!observations.has(sub.partId)) observations.set(sub.partId, inspectPart(session.sim.live, sub.partId));
      const observed = observations.get(sub.partId);
      const observation = observed ? { ...observed, contacts: [...observed.contacts] } : null;
      deliverInspection(
        sub,
        { t: 'inspection', v: 1, requestId: sub.requestId, rev: session.record.rev, runControl: control, observation },
        (value) => {
          saveInspectionAttachment(ws, sub);
          peers.send(value, ws);
          if (!value.observation) this.remove(ws);
        },
      );
    }
  }
}
