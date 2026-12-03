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
      <label className="check">
        <input
          id="exportTransparent"
          type="checkbox"
          disabled={jpeg}
          checked={values.transparent}
          onChange={(e) => change('transparent', e.target.checked)}
        />
        Preserve transparency
      </label>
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
