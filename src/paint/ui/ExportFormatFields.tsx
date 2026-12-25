import { Checkbox } from '@workbench-soft/web-ui/checkbox';
import type { ExportFieldProps } from './export-types';
import { uiText } from './ui-text';

export function ExportFormatFields({ values, change }: ExportFieldProps) {
  const text = uiText().dialog;
  const jpeg = values.mime === 'image/jpeg';
  return (
    <>
      {values.mime !== 'image/png' && (
        <label>
          {text.quality}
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
        label={text.transparency}
        disabled={jpeg}
        checked={values.transparent}
        onCheckedChange={(checked) => change('transparent', checked)}
      />
      {(jpeg || !values.transparent) && (
        <label>
          {text.background}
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
