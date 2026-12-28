import { renderSharedPresence } from '../engine/shared-presence-render';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { publishPresenceParticipants } from './presence-participants';
import { readPresencePeers } from './presence-peers';
import { createPresenceSender } from './presence-sender';
import {
  emptyPresence,
  type PresenceAwareness,
  type PresenceEnginePort,
  type PresenceIdentity,
  type PresenceScheduler,
  type PresenceSize,
} from './presence-types';

type Options = {
  target: EventTarget;
  awareness: PresenceAwareness;
  identity: PresenceIdentity;
  size: () => PresenceSize;
  visibility?: Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'>;
  scheduler?: PresenceScheduler;
};

// Attach to an already authorized channel; awareness never edits the Y.Doc or grants a role.
export function connectSharedPresence(options: Options) {
  const { awareness, target, visibility } = options;
  const sender = createPresenceSender(awareness, options.identity, options.size, options.scheduler);
  const participants = publishPresenceParticipants(target);
  let engine: PresenceEnginePort<typeof renderSharedPresence> | undefined;
  let stopLocal = () => {};
  let disposed = false;
  const receive = () => {
    if (disposed) return;
    const peers = readPresencePeers(awareness.getStates(), options.size(), awareness.clientID);
    participants.update(peers, awareness.clientID);
    engine?.show(peers.filter((peer) => peer.clientId !== awareness.clientID));
  };
  const hide = () => {
    if (visibility?.visibilityState !== 'hidden') return;
    if (engine) engine.clearLocal();
    else sender.push(emptyPresence, true);
  };
  let stopPort = () => {};
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    const actions = [
      stopPort,
      stopLocal,
      () => visibility?.removeEventListener('visibilitychange', hide),
      () => awareness.off('change', receive),
      () => engine?.clearLocal(),
      () => engine?.show([]),
      sender.dispose,
      participants.dispose,
    ];
    const errors: unknown[] = [];
    for (const action of actions) {
      try {
        action();
      } catch (error) {
        errors.push(error);
      }
    }
    if (errors.length) throw new AggregateError(errors, 'Participant presence cleanup failed.');
  };
  try {
    awareness.on('change', receive);
    visibility?.addEventListener('visibilitychange', hide);
    stopPort = awaitPaintPort(
      target,
      'collaboration-presence',
      (port: PresenceEnginePort<typeof renderSharedPresence>) => {
        if (disposed) return;
        engine = port;
        stopLocal = port.subscribe(
          (sample, immediate) =>
            sender.push(visibility?.visibilityState === 'hidden' ? emptyPresence : sample, immediate),
          renderSharedPresence,
        );
        sender.push(visibility?.visibilityState === 'hidden' ? emptyPresence : port.getLocal(), true);
        receive();
      },
    );
    if (!engine) sender.push(emptyPresence, true);
    receive();
  } catch (error) {
    dispose();
    throw error;
  }
  return { dispose, setIdentity: sender.identity };
}
