import type { GridStep } from '../../kinetic/grid-snap.ts';
import { parseGridStep } from '../../kinetic/grid-snap.ts';
import { editToolsCopy } from './edit-tools-copy.ts';

type Props = {
  step: GridStep;
  onChange: (step: GridStep) => void;
  mechanical: boolean;
  onMechanicalChange: (enabled: boolean) => void;
};

export function GridSnap({ step, onChange, mechanical, onMechanicalChange }: Props) {
  const copy = editToolsCopy();
  return (
    <div class="snap-settings">
      <label class="grid-snap-setting">
        {copy.gridSnap}
        <select
          id="grid-snap"
          value={String(step)}
          onChange={(event) => onChange(parseGridStep(event.currentTarget.value))}
        >
          <option value="0">{copy.off}</option>
          <option value="12">12 px</option>
          <option value="24">24 px</option>
          <option value="48">48 px</option>
        </select>
      </label>
      <label class="mechanical-snap-setting" title={copy.gearTitle}>
        <input
          id="mechanical-snap"
          type="checkbox"
          checked={mechanical}
          aria-describedby="mechanical-snap-help"
          onChange={(event) => onMechanicalChange(event.currentTarget.checked)}
        />
        {copy.gearSnap}
      </label>
      <small id="mechanical-snap-help">{copy.gearHelp}</small>
    </div>
  );
}
