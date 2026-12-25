import { Select } from '@workbench-soft/web-ui/select';
import { ExportFormatFields } from './ExportFormatFields';
import { ExportSizeFields } from './ExportSizeFields';
import type { ExportFieldProps } from './export-types';
import { uiText } from './ui-text';

type Props = ExportFieldProps & { scale: (factor: number) => void };

export function ExportFields({ values, change, scale }: Props) {
  const text = uiText().dialog;
  const formats = [
    { value: 'image/png', label: 'PNG · ' + text.lossless },
    { value: 'image/jpeg', label: text.jpeg },
    { value: 'image/webp', label: text.webp },
  ];
  return (
    <>
      <label>
        {text.filename}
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
        label={text.format}
        options={formats}
        value={values.mime}
        placeholder={text.chooseFormat}
        unavailableLabel={text.noFormat}
        onValueChange={(mime) => change('mime', mime)}
      />
      <ExportSizeFields values={values} change={change} scale={scale} />
      <ExportFormatFields values={values} change={change} />
    </>
  );
}
