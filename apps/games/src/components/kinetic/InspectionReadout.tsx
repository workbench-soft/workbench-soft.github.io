import type { InspectionFrame } from '../../shared/machine-inspection-protocol.ts';
import type { InspectionNode } from '../../kinetic/inspection-chain.ts';
import { InspectionMotion, inspectionNumber as number } from './InspectionMotion.tsx';
import { stopCopy } from '../../kinetic/inspection-stop.ts';
import { inspectionPanelCopy } from './inspection-panel-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';
type Props = { frame?: InspectionFrame; chain: InspectionNode[]; names: Record<string, string> };
export function InspectionReadout({ frame, chain, names }: Props) {
  const value = frame?.observation;
  if (!frame || !value) return null;
  const stop = stopCopy();
  const t = inspectionPanelCopy();
  return (
    <div class="inspection-readout" aria-live="off">
      <p class="inspection-sample">
        {fill(t.observed, { tick: frame.runControl.tick, s: (frame.runControl.tick / 60).toFixed(2) })}
      </p>
      <InspectionMotion value={value} />
      <dl class="inspection-values">
        {value.signal !== null && (
          <div>
            <dt>{t.signal}</dt>
            <dd>{value.signal ? 'HIGH' : 'LOW'}</dd>
          </div>
        )}
        {value.switchOn !== undefined && (
          <div>
            <dt>{t.liveSwitch}</dt>
            <dd>{value.switchOn ? t.on : t.off}</dd>
          </div>
        )}
        {value.timer && (
          <div>
            <dt>{t.timer}</dt>
            <dd>
              {value.timer.remainingTicks === null
                ? t.waiting
                : countText(t.lang, value.timer.remainingTicks, t.ticks, {
                    s: number(value.timer.remainingTicks / 60),
                  })}
            </dd>
          </div>
        )}
      </dl>
      <h4>{t.recent}</h4>
      {!value.contacts.length ? (
        <p>{t.noContacts}</p>
      ) : (
        <ul>
          {value.contacts.map((c) => (
            <li key={c.id}>
              <span>{names[c.id] ?? t.removed}</span> · {fill(t.span, { from: c.startTick, to: c.endTick })}
              {frame.runControl.tick - c.endTick <= 1 ? ' · ' + t.active : ''}
            </li>
          ))}
        </ul>
      )}
      {value.truncated && <p>{t.truncated}</p>}
      {!!chain.length && (
        <>
          <h4>{t.chain}</h4>
          <p>{t.chainHelp}</p>
          <ol class="inspection-chain" aria-label={t.chainLabel}>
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
