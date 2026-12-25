import type { ConnectionModel } from '../../kinetic/connection-model.ts';
import { PortControls, type PortHandlers } from './PortControls.tsx';
import { CanvasConnectionAction, type CanvasConnectionProps } from './CanvasConnectionAction.tsx';
import { connectionControlsCopy } from './connection-controls-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';

type Props = { model: ConnectionModel; onAction: () => void };
type ConnectProps = PortHandlers &
  CanvasConnectionProps & { model: ConnectionModel; onAction: (port?: 'set' | 'reset') => void };

export function ConnectAction({ model, onAction, canvas, onCanvas, ...ports }: ConnectProps) {
  const t = connectionControlsCopy();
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
          {fill(t.connectTo, { port: port.toUpperCase() })}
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
      {connectionControlsCopy().disconnectAll}
    </button>
  );
}

/** A plain value: it changes with every edit, so it does not announce itself. */
const Count = ({ id, label, value }: { id: string; label: string; value: string }) => (
  <div class="field">
    {label}{' '}
    <output id={id} aria-live="off">
      {value}
    </output>
  </div>
);

export function ConnectionMetrics({ model }: { model: ConnectionModel }) {
  const t = connectionControlsCopy();
  return (
    <>
      <Count id="wire-count" label={t.wires} value={model.wires} />
      {model.outputs ? (
        <div class="field">
          {t.output} <output>{model.outputs}</output>
        </div>
      ) : null}
      <Count id="transmission-count" label={t.drives} value={model.drives} />
      <Count id="rope-count" label={t.ropes} value={model.ropes} />
      <Count id="hose-count" label={t.hoses} value={model.hoses} />
      <Count id="weld-count" label={t.welds} value={model.welds} />
      <output id="overlap-warning" hidden={!model.overlapCount}>
        {countText(t.lang, model.overlapCount, t.overlap)}
      </output>
      <output id="mechanical-run-warning" hidden={!model.runIssue}>
        {model.runIssue}
      </output>
      <output id="hoist-warning" hidden={!model.invalidHoist}>
        {t.hoist}
      </output>
      <output id="rope-warning" hidden={!model.invalidRope}>
        {t.rope}
      </output>
      <output id="transmission-warning" hidden={!model.invalid}>
        {t.transmission}
      </output>
    </>
  );
}
