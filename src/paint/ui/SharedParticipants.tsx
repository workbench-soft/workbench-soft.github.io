import { useSyncExternalStore } from 'react';
import { getPresenceParticipants } from '../collaboration/presence-participants';
import { toolTitle } from './tool-title';
import { toolNames } from '../../../public/paint/modules/tool-presentation.js';
import { fill, uiText } from './ui-text';

export function SharedParticipants({ target }: { target: EventTarget }) {
  const port = getPresenceParticipants(target);
  const peers = useSyncExternalStore(port.subscribe, port.getSnapshot, () => null);
  if (!peers) return null;
  const { people } = uiText();
  return (
    <section className="shared-participants" aria-label={people.participants}>
      <h3>
        {people.participants} ({peers.length})
      </h3>
      <ul>
        {peers.map((peer) => (
          <li key={peer.clientId}>
            <span className="shared-participant-color" style={{ backgroundColor: peer.color }} aria-hidden="true" />
            <span>{peer.self ? fill(people.you, peer.name) : peer.name}</span>
            {peer.tool && <small>{toolTitle(peer.tool, toolNames[peer.tool as keyof typeof toolNames])}</small>}
          </li>
        ))}
      </ul>
      {!peers.length && <p>{people.noPeers}</p>}
    </section>
  );
}
