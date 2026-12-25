import { Checkbox } from '@workbench-soft/web-ui/checkbox';
import type { ExportFieldProps } from './export-types';
import { uiText } from './ui-text';

type Props = ExportFieldProps & { scale: (factor: number) => void };

export function ExportSizeFields({ values, change, scale }: Props) {
  const text = uiText().dialog;
  return (
    <>
      <div className="export-sizes">
        {(['width', 'height'] as const).map((key) => (
          <label key={key}>
            {key === 'width' ? text.width : text.height}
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
      <Checkbox
        id="exportLock"
        label={text.ratio}
        checked={values.lock}
        onCheckedChange={(checked) => change('lock', checked)}
      />
      <div className="presets">
        {[0.5, 1, 2].map((factor) => (
          <button key={factor} type="button" onClick={() => scale(factor)}>
            {factor === 1 ? text.original : factor * 100 + '%'}
          </button>
        ))}
      </div>
    </>
  );
}
