import { WORLD, type Part } from '../../shared/machine.ts';
import { suggestedCustomBuildArea, type CustomBuildArea } from '../../shared/machine-custom-build-area.ts';

type Props = {
  parts: readonly Part[];
  area?: CustomBuildArea;
  onChange: (area: CustomBuildArea | undefined) => void;
};
const fields = [
  ['minX', 'Minimum X (px)'],
  ['maxX', 'Maximum X (px)'],
  ['minY', 'Minimum Y (px)'],
  ['maxY', 'Maximum Y (px)'],
] as const;

export function CustomMissionBuildArea({ parts, area, onChange }: Props) {
  return (
    <fieldset>
      <legend>Construction area</legend>
      <label>
        <input
          type="checkbox"
          checked={area !== undefined}
          onChange={(event) => onChange(event.currentTarget.checked ? suggestedCustomBuildArea(parts) : undefined)}
        />
        Restrict added part centres
      </label>
      {area && (
        <>
          <p>
            Only added part centres must be inside this rectangle. Locked parts and simulated movement are
            unrestricted.
          </p>
          {fields.map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                type="number"
                name={'build-' + key}
                required
                min={-WORLD}
                max={WORLD}
                step="any"
                value={Number.isFinite(area[key]) ? area[key] : ''}
                onInput={(event) => onChange({ ...area, [key]: event.currentTarget.valueAsNumber })}
              />
            </label>
          ))}
        </>
      )}
    </fieldset>
  );
}
