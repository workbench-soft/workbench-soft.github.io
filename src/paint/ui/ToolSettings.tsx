import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { colorSetting, rangeSettings, toggleSettings } from '../../../public/paint/modules/tool-settings.js';
import { settingLabel } from './retouch-copy';
import type { ToolSettingsPort, ToolSettingsState } from './tool-settings-types';
import { uiText } from './ui-text';

type Props = { port: ToolSettingsPort; store: StoreApi<ToolSettingsState> };

function RangeSetting({ setting, port, store }: Props & { setting: (typeof rangeSettings)[number] }) {
  const value = useStore(store, (state) => String(state[setting.id]));
  return (
    <>
      {settingLabel(setting)}
      <input
        id={setting.id}
        data-paint-react=""
        type="range"
        min={setting.min}
        max={setting.max}
        value={value}
        onChange={(event) => port.apply(setting.id, event.currentTarget.value)}
      />
      <output id={setting.id + 'Value'}>{value + setting.suffix}</output>
    </>
  );
}

function ColorSetting({ port, store }: Props) {
  const value = useStore(store, (state) => String(state.color));
  return (
    <>
      {uiText().panel.color}
      <input
        id="color"
        data-paint-react=""
        type="color"
        value={value}
        onChange={(event) => port.apply('color', event.currentTarget.value)}
      />
    </>
  );
}

function ToggleSetting({ setting, port, store }: Props & { setting: (typeof toggleSettings)[number] }) {
  const checked = useStore(store, (state) => Boolean(state[setting.id]));
  return (
    <>
      <input
        id={setting.id}
        data-paint-react=""
        type="checkbox"
        checked={checked}
        onChange={(event) => port.apply(setting.id, event.currentTarget.checked)}
      />
      {settingLabel(setting)}
    </>
  );
}

export function ToolSetting({ id, ...props }: Props & { id: string }) {
  if (id === colorSetting.id) return <ColorSetting {...props} />;
  const range = rangeSettings.find((setting) => setting.id === id);
  if (range) return <RangeSetting setting={range} {...props} />;
  const toggle = toggleSettings.find((setting) => setting.id === id);
  if (toggle) return <ToggleSetting setting={toggle} {...props} />;
  throw new Error('Unknown Paint tool setting: ' + id);
}
