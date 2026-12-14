import type { ExportFieldProps } from './export-types';

type Props = ExportFieldProps & { scale: (factor: number) => void };

export function ExportSizeFields({ values, change, scale }: Props) {
  return (
    <>
      <div className="export-sizes">
        {(['width', 'height'] as const).map((key) => (
          <label key={key}>
            {key === 'width' ? 'Width (px)' : 'Height (px)'}
            <input
              id={key === 'width' ? 'exportWidth' : 'exportHeight'}
              type="number"
              min={1}
              max={16384}
              required
              value={values[key]}
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        ))}
      </div>
      <label className="check">
        <input
          id="exportLock"
          type="checkbox"
          checked={values.lock}
          onChange={(e) => change('lock', e.target.checked)}
        />
        Preserve aspect ratio
      </label>
      <div className="presets">
        {[0.5, 1, 2].map((factor) => (
          <button key={factor} type="button" onClick={() => scale(factor)}>
            {factor === 1 ? 'Original' : factor * 100 + '%'}
          </button>
        ))}
      </div>
    </>
  );
}
