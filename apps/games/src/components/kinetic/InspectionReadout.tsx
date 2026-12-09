import type { InspectionFrame } from '../../shared/machine-inspection-protocol.ts';
import type { InspectionNode } from '../../kinetic/inspection-chain.ts';
import { InspectionMotion, inspectionNumber as number } from './InspectionMotion.tsx';
import { stopCopy } from '../../kinetic/inspection-stop.ts';
type Props = { frame?: InspectionFrame; chain: InspectionNode[]; names: Record<string, string> };
export function InspectionReadout({ frame, chain, names }: Props) {
  const value = frame?.observation;
  if (!frame || !value) return null;
  const stop = stopCopy();
  return (
    <div class="inspection-readout" aria-live="off">
      <p class="inspection-sample">
        Observed at tick {frame.runControl.tick} · {(frame.runControl.tick / 60).toFixed(2)} s
      </p>
      <InspectionMotion value={value} />
      <dl class="inspection-values">
        {value.signal !== null && (
          <div>
            <dt>Signal</dt>
            <dd>{value.signal ? 'HIGH' : 'LOW'}</dd>
          </div>
        )}
        {value.switchOn !== undefined && (
          <div>
            <dt>Live switch</dt>
            <dd>{value.switchOn ? 'ON' : 'OFF'}</dd>
          </div>
        )}
        {value.timer && (
          <div>
            <dt>Timer remaining</dt>
            <dd>
              {value.timer.remainingTicks === null
                ? 'Waiting for input'
                : `${value.timer.remainingTicks} ticks · ${number(value.timer.remainingTicks / 60)} s`}
            </dd>
          </div>
        )}
      </dl>
      <h4>Recent contacts</h4>
      {!value.contacts.length ? (
        <p>No recorded contacts for this part.</p>
      ) : (
        <ul>
          {value.contacts.map((c) => (
            <li key={c.id}>
              <span>{names[c.id] ?? 'Removed part'}</span> · ticks {c.startTick}–{c.endTick}
              {frame.runControl.tick - c.endTick <= 1 ? ' · active' : ''}
            </li>
          ))}
        </ul>
      )}
      {value.truncated && <p>Showing the bounded contact history; earlier contacts may be omitted.</p>}
      {!!chain.length && (
        <>
          <h4>Signal chain</h4>
          <p>Latest signal frame. Up to six upstream parts; expand an input by selecting it in the inspector.</p>
          <ol class="inspection-chain" aria-label="Signal connections and observed states">
            {chain.map((node) => (
              <li key={node.id} style={{ '--chain-depth': Math.min(3, node.depth) }}>
                <span class="inspection-level" data-active={node.on}>
                  {node.on ? 'HIGH' : 'LOW'}
                </span>
                <strong>{node.label}</strong>
                {node.feeds && <span> → {node.feeds}</span>}
                {node.stop && (
                  <span class="inspection-stop" lang={stop.lang}>
                    {' '}
                    ⚠ {stop.label}
                  </span>
                )}
                <p>{node.reason}</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
