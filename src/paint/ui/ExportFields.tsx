import { ExportFormatFields } from './ExportFormatFields';
import { ExportSizeFields } from './ExportSizeFields';
import type { ExportFieldProps } from './export-types';

type Props = ExportFieldProps & { scale: (factor: number) => void; bootstrap?: boolean };

export function ExportFields({ values, change, scale, bootstrap = false }: Props) {
  return (
    <>
      <label>
        Filename
        <input
          id="exportName"
          value={values.name}
          required
          maxLength={120}
          onChange={(e) => change('name', e.target.value)}
        />
      </label>
      <label>
        Format
        <select id="exportFormat" value={values.mime} onChange={(e) => change('mime', e.target.value)}>
          <option value="image/png">PNG · lossless</option>
          <option value="image/jpeg">JPEG · smaller file</option>
          <option value="image/webp">WebP · efficient</option>
        </select>
      </label>
      <ExportSizeFields values={values} change={change} scale={scale} bootstrap={bootstrap} />
      <ExportFormatFields values={values} change={change} bootstrap={bootstrap} />
    </>
  );
}
