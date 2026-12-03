import { createPortal } from 'react-dom';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { colorSetting, rangeSettings, toggleSettings } from '../../../public/paint/modules/tool-settings.js';
import type { ToolSettingsPort, ToolSettingsState } from './tool-settings-types';

type Props = { port: ToolSettingsPort; store: StoreApi<ToolSettingsState> };

function RangeSetting({ setting, port, store }: Props & { setting: (typeof rangeSettings)[number] }) {
  const value = useStore(store, (state) => String(state[setting.id]));
  return (
    <>
      {setting.label}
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
      {colorSetting.label}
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
      {setting.label}
    </>
  );
}

export function ToolSettings({ slots, ...props }: Props & { slots: Record<string, HTMLElement> }) {
  return (
    <>
      {rangeSettings.map((setting) =>
        createPortal(<RangeSetting setting={setting} {...props} />, slots[setting.id], setting.id),
      )}
      {createPortal(<ColorSetting {...props} />, slots.color, 'color')}
      {toggleSettings.map((setting) =>
        createPortal(<ToggleSetting setting={setting} {...props} />, slots[setting.id], setting.id),
      )}
    </>
  );
}
