import type { PortAuthoringModel } from '../../kinetic/port-authoring-model.ts';

export type PortHandlers = { onPort: (id: string) => void; onTarget: (id: string) => void; onSnap: () => void };
type Props = PortHandlers & { model: PortAuthoringModel };

export function PortControls({ model, onPort, onTarget, onSnap }: Props) {
  return (
    <div class="port-authoring" hidden={!model.hasPart}>
      <label class="port-field" htmlFor="connection-port">
        Port on selected part
        <select
          id="connection-port"
          value={model.selected}
          disabled={!model.enabled}
          aria-describedby="connection-preview connection-reason"
          onChange={(event) => onPort(event.currentTarget.value)}
        >
          <option value="">Automatic connection</option>
          {model.ports.map((port) => (
            <option key={port.id} value={port.id}>
              {port.label}
            </option>
          ))}
        </select>
      </label>
      <div hidden={!model.started}>
        <p id="connection-source">First port: {model.source}</p>
        <label class="port-field" htmlFor="connection-target">
          Compatible destination
          <select
            id="connection-target"
            value={model.destination}
            disabled={!model.enabled || !model.targets.length}
            aria-describedby="connection-destinations connection-reason"
            onChange={(event) => onTarget(event.currentTarget.value)}
          >
            <option value="">Choose a compatible endpoint</option>
            {model.targets.map((target) => (
              <option key={target.id} value={target.id}>
                {target.label}
              </option>
            ))}
          </select>
        </label>
        <output id="connection-destinations" aria-live="polite">
          {model.targets.length} compatible endpoints
        </output>
      </div>
      <output id="connection-preview" aria-live="polite">
        {model.preview}
      </output>
      <output id="connection-reason" hidden={!model.reason}>
        {model.reason}
      </output>
      <div hidden={!model.snapRelevant}>
        <button
          id="snap-connection"
          aria-disabled={!model.canSnap || undefined}
          onClick={onSnap}
          aria-describedby="connection-snap-help connection-reason"
        >
          Snap selected part to drive spacing
        </button>
        <p id="connection-snap-help">
          A nearby gear or rack can snap into valid spacing. Locked parts stay fixed. Connect after the move is saved.
        </p>
      </div>
    </div>
  );
}
