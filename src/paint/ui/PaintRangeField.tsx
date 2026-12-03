import { rangeSettings } from '../../../public/paint/modules/tool-settings.js';

type Props = { id: string; hidden?: boolean; option?: boolean };

export function PaintRangeField({ id, hidden = false, option = true }: Props) {
  const setting = rangeSettings.find((field) => field.id === id);
  if (!setting) throw new Error('Unknown Paint range field: ' + id);
  return (
    <label id={option ? id + 'Option' : undefined} hidden={hidden}>
      {setting.label}
      <input id={id} type="range" min={setting.min} max={setting.max} defaultValue={setting.initial} />
      <output id={id + 'Value'}>{setting.initial + setting.suffix}</output>
    </label>
  );
}
