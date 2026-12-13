import { PARTS } from '../../shared/machine.ts';
import { partName } from '../../kinetic/part-name.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { workbenchControlsCopy } from './workbench-controls-copy.ts';
import type { ReplayDocument } from '../../shared/machine-replay-document.ts';
import type { ReplayIndex } from '../../shared/machine-replay-index.ts';
import { replayFramePair, replayPose, replaySignal } from '../../shared/machine-replay-seek.ts';

export function ReplayPartReadout({
  document,
  index,
  tick,
  selected,
  onSelect,
}: {
  document: ReplayDocument;
  index: ReplayIndex;
  tick: number;
  selected: number;
  onSelect: (value: number) => void;
}) {
  const t = workbenchControlsCopy();
  if (!index.parts) return <p lang={t.lang}>{t.noParts}</p>;
  selected = Math.max(0, Math.min(index.parts - 1, selected));
  const pair = replayFramePair(index, tick),
    pose = replayPose(index, selected, pair);
  const part = document.blueprint.design.parts[selected];
  return (
    <div lang={t.lang} class="replay-part-readout">
      <label htmlFor="replay-part">{t.inspect}</label>
      <select id="replay-part" value={selected} onChange={(e) => onSelect(Number(e.currentTarget.value))}>
        {document.blueprint.design.parts.map((p, i) => (
          <option value={i} key={p.id}>
            {i + 1}. {partName(p.kind)}
          </option>
        ))}
      </select>
      <output id="replay-part-state" aria-live="off">
        {fill(t.readout, {
          name: partName(part.kind),
          x: pose.x.toFixed(2),
          y: pose.y.toFixed(2),
          angle: ((pose.a * 180) / Math.PI).toFixed(2),
          vx: pose.vx.toFixed(2),
          vy: pose.vy.toFixed(2),
          spin: pose.spin.toFixed(2),
        })}
        {PARTS[part.kind].signal &&
          ' ' + fill(t.signal, { state: replaySignal(index, selected, pair) ? 'HIGH' : 'LOW' })}
      </output>
    </div>
  );
}
