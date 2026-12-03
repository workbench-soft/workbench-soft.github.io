import type { GridStep } from '../../kinetic/grid-snap.ts';
import { parseGridStep } from '../../kinetic/grid-snap.ts';

type Props = { step: GridStep; onChange: (step: GridStep) => void };

export function GridSnap({ step, onChange }: Props) {
  return (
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
  );
}
