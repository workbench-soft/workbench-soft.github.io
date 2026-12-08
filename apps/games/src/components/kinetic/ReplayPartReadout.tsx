import { PARTS } from '../../shared/machine.ts';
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
  if (!index.parts) return <p lang="en">This replay contains no parts.</p>;
  selected = Math.max(0, Math.min(index.parts - 1, selected));
  const pair = replayFramePair(index, tick),
    pose = replayPose(index, selected, pair);
  const part = document.blueprint.design.parts[selected];
  return (
    <div lang="en" class="replay-part-readout">
      <label htmlFor="replay-part">Inspect preview part</label>
      <select id="replay-part" value={selected} onChange={(e) => onSelect(Number(e.currentTarget.value))}>
        {document.blueprint.design.parts.map((p, i) => (
          <option value={i} key={p.id}>
            {i + 1}. {PARTS[p.kind].name}
          </option>
        ))}
      </select>
      <output id="replay-part-state" aria-live="off">
        {PARTS[part.kind].name}: X {pose.x.toFixed(2)} px, Y {pose.y.toFixed(2)} px, rotation{' '}
        {((pose.a * 180) / Math.PI).toFixed(2)}°. Velocity {pose.vx.toFixed(2)}, {pose.vy.toFixed(2)} px/s; spin{' '}
        {pose.spin.toFixed(2)} rad/s.
        {PARTS[part.kind].signal && ` Signal ${replaySignal(index, selected, pair) ? 'HIGH' : 'LOW'}.`}
      </output>
    </div>
  );
}
