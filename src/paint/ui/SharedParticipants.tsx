import { useSyncExternalStore } from 'react';
import { getPresenceParticipants } from '../collaboration/presence-participants';
import { toolNames } from '../../../public/paint/modules/tool-presentation.js';

export function SharedParticipants({ target }: { target: EventTarget }) {
  const port = getPresenceParticipants(target);
  const peers = useSyncExternalStore(port.subscribe, port.getSnapshot, () => null);
  if (!peers) return null;
  return (
    <section className="shared-participants" aria-label="Participants">
      <h3>Participants ({peers.length})</h3>
      <ul>
        {peers.map((peer) => (
          <li key={peer.clientId}>
            <span className="shared-participant-color" style={{ backgroundColor: peer.color }} aria-hidden="true" />
            <span>
              {peer.name}
              {peer.self ? ' (you)' : ''}
            </span>
            {peer.tool && <small>{toolNames[peer.tool as keyof typeof toolNames]}</small>}
          </li>
        ))}
      </ul>
      {!peers.length && <p>No participant presence is available.</p>}
    </section>
  );
}
