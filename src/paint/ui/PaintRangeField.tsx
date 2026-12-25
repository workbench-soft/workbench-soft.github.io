import { rangeSettings } from '../../../public/paint/modules/tool-settings.js';
import { settingLabel, settingLanguage } from './retouch-copy';
import type { PropertyPanelControls } from './property-panel-types';

type Props = { id: string; hidden?: boolean; option?: boolean; controls?: PropertyPanelControls };

export function PaintRangeField({ id, hidden = false, option = true, controls }: Props) {
  const setting = rangeSettings.find((field) => field.id === id);
  if (!setting) throw new Error('Unknown Paint range field: ' + id);
  return (
    <label
      lang={settingLanguage(id)}
      id={option ? id + 'Option' : undefined}
      hidden={option ? (controls?.hidden[id + 'Option'] ?? hidden) : hidden}
    >
      {controls?.tool(id) ?? (
        <>
          {settingLabel(setting)}
          <input id={id} type="range" min={setting.min} max={setting.max} defaultValue={setting.initial} />
          <output id={id + 'Value'}>{setting.initial + setting.suffix}</output>
        </>
      )}
    </label>
  );
}
