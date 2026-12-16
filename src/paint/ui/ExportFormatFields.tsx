import { Checkbox } from '@workbench-soft/web-ui/checkbox';
import type { ExportFieldProps } from './export-types';

export function ExportFormatFields({ values, change }: ExportFieldProps) {
  const jpeg = values.mime === 'image/jpeg';
  return (
    <>
      {values.mime !== 'image/png' && (
        <label>
          Quality
          <input
            id="exportQuality"
            type="range"
            min={1}
            max={100}
            value={values.quality}
            onChange={(e) => change('quality', e.target.value)}
          />
          <output id="exportQualityValue">{values.quality}%</output>
        </label>
      )}
      <Checkbox
        id="exportTransparent"
        label="Preserve transparency"
        disabled={jpeg}
        checked={values.transparent}
        onCheckedChange={(checked) => change('transparent', checked)}
      />
      {(jpeg || !values.transparent) && (
        <label>
          Background
          <input
            id="exportBackground"
            type="color"
            value={values.background}
            onChange={(e) => change('background', e.target.value)}
          />
        </label>
      )}
    </>
  );
}
