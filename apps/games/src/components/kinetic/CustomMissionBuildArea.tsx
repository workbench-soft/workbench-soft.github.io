import { WORLD, type Part } from '../../shared/machine.ts';
import { suggestedCustomBuildArea, type CustomBuildArea } from '../../shared/machine-custom-build-area.ts';
import { customAuthoringCopy } from '../../kinetic/custom-authoring-copy.ts';

type Props = {
  parts: readonly Part[];
  area?: CustomBuildArea;
  onChange: (area: CustomBuildArea | undefined) => void;
};
const fields = ['minX', 'maxX', 'minY', 'maxY'] as const;

export function CustomMissionBuildArea({ parts, area, onChange }: Props) {
  const t = customAuthoringCopy();
  return (
    <fieldset lang={t.lang}>
      <legend>{t.areaLegend}</legend>
      <label>
        <input
          type="checkbox"
          checked={area !== undefined}
          onChange={(event) => onChange(event.currentTarget.checked ? suggestedCustomBuildArea(parts) : undefined)}
        />
        {t.areaToggle}
      </label>
      {area && (
        <>
          <p>{t.areaHelp}</p>
          {fields.map((key) => (
            <label key={key}>
              {t[key]}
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
