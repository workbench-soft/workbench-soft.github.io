import type { GridStep } from '../../kinetic/grid-snap.ts';
import { parseGridStep } from '../../kinetic/grid-snap.ts';

type Props = {
  step: GridStep;
  onChange: (step: GridStep) => void;
  mechanical: boolean;
  onMechanicalChange: (enabled: boolean) => void;
};

export function GridSnap({ step, onChange, mechanical, onMechanicalChange }: Props) {
  return (
    <div class="snap-settings">
      <label class="grid-snap-setting">
        Grid snap
        <select
          id="grid-snap"
          value={String(step)}
          onChange={(event) => onChange(parseGridStep(event.currentTarget.value))}
        >
          <option value="0">Off</option>
          <option value="12">12 px</option>
          <option value="24">24 px</option>
          <option value="48">48 px</option>
        </select>
      </label>
      <label class="mechanical-snap-setting" title="Nearby gear and rack spacing takes priority over the grid.">
        <input
          id="mechanical-snap"
          type="checkbox"
          checked={mechanical}
          aria-describedby="mechanical-snap-help"
          onChange={(event) => onMechanicalChange(event.currentTarget.checked)}
        />
        Gear / rack snap
      </label>
      <small id="mechanical-snap-help">Align nearby gears or racks; connect them separately.</small>
    </div>
  );
}
