import type { ConnectionModel } from '../../kinetic/connection-model.ts';
import { PortControls, type PortHandlers } from './PortControls.tsx';
import { CanvasConnectionAction, type CanvasConnectionProps } from './CanvasConnectionAction.tsx';

type Props = { model: ConnectionModel; onAction: () => void };
type ConnectProps = PortHandlers &
  CanvasConnectionProps & { model: ConnectionModel; onAction: (port?: 'set' | 'reset') => void };

export function ConnectAction({ model, onAction, canvas, onCanvas, ...ports }: ConnectProps) {
  return (
    <>
      <CanvasConnectionAction canvas={canvas} onCanvas={onCanvas} />
      <PortControls model={model.ports} {...ports} />
      <button
        id="connect-selected"
        disabled={!model.ports.hasPart}
        aria-disabled={!model.canConnect || undefined}
        aria-describedby="connection-preview connection-reason"
        onClick={() => onAction()}
      >
        {model.label}
      </button>
      {(model.hasNamedPorts ? (['set', 'reset'] as const) : []).map((port) => (
        <button
          key={port}
          aria-disabled={!model.namedPorts.includes(port) || undefined}
          aria-describedby="connection-reason"
          onClick={() => onAction(port)}
        >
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
    <button
      id="disconnect-selected"
      disabled={!model.ports.hasPart}
      aria-disabled={!model.canDisconnect || undefined}
      aria-describedby="connection-reason"
      onClick={onAction}
    >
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
