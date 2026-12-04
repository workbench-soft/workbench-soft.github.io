import type { ConnectionModel } from '../../kinetic/connection-model.ts';

type Props = { model: ConnectionModel; onAction: () => void };
type ConnectProps = { model: ConnectionModel; onAction: (port?: 'set' | 'reset') => void };

export function ConnectAction({ model, onAction }: ConnectProps) {
  return (
    <>
      <button id="connect-selected" disabled={!model.canConnect} onClick={() => onAction()}>
        {model.label}
      </button>
      {model.namedPorts.map((port) => (
        <button key={port} onClick={() => onAction(port)}>
          Connect to {port.toUpperCase()}
        </button>
      ))}
      <output id="connection-status" hidden={!model.first}>
        {model.first}
      </output>
    </>
  );
}

export function DisconnectAction({ model, onAction }: Props) {
  return (
    <button id="disconnect-selected" disabled={!model.canDisconnect} onClick={onAction}>
      Disconnect all links from selected part
    </button>
  );
}

export function ConnectionMetrics({ model }: { model: ConnectionModel }) {
  return (
    <>
      <div class="field">
        Wires <output id="wire-count">{model.wires}</output>
      </div>
      {model.outputs ? (
        <div class="field">
          Selected output <output>{model.outputs}</output>
        </div>
      ) : null}
      <div class="field">
        Drives <output id="transmission-count">{model.drives}</output>
      </div>
      <div class="field">
        Ropes <output id="rope-count">{model.ropes}</output>
      </div>
      <div class="field">
        Air hoses <output id="hose-count">{model.hoses}</output>
      </div>
      <div class="field">
        Rigid joints <output id="weld-count">{model.welds}</output>
      </div>
      <output id="overlap-warning" hidden={!model.overlapCount}>
        {model.overlapCount} overlapping parts highlighted. Check for unintended collisions before running.
      </output>
      <output id="mechanical-run-warning" hidden={!model.runIssue}>
        {model.runIssue}
      </output>
      <output id="hoist-warning" hidden={!model.invalidHoist}>
        Hoist needs two distinct loads below its left and right ports at their connected lengths.
      </output>
      <output id="rope-warning" hidden={!model.invalidRope}>
        A rope is invalid or stretched beyond its maximum length. Move its endpoints closer.
      </output>
      <output id="transmission-warning" hidden={!model.invalid}>
        Some gears or pulleys are out of range. Adjust their spacing before running.
      </output>
    </>
  );
}
