import { Select } from '@workbench-soft/web-ui/select';
import { ExportFormatFields } from './ExportFormatFields';
import { ExportSizeFields } from './ExportSizeFields';
import type { ExportFieldProps } from './export-types';

type Props = ExportFieldProps & { scale: (factor: number) => void };

const formatOptions = [
  { value: 'image/png', label: 'PNG · lossless' },
  { value: 'image/jpeg', label: 'JPEG · smaller file' },
  { value: 'image/webp', label: 'WebP · efficient' },
];

export function ExportFields({ values, change, scale }: Props) {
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
      <Select
        id="exportFormat"
        label="Format"
        options={formatOptions}
        value={values.mime}
        placeholder="Choose format"
        unavailableLabel="Format unavailable"
        onValueChange={(mime) => change('mime', mime)}
      />
      <ExportSizeFields values={values} change={change} scale={scale} />
      <ExportFormatFields values={values} change={change} />
    </>
  );
}
