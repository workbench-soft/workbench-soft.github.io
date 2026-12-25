import { InitialPropertyAction } from './PropertyAction';
import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';
import { colorSetting, toggleSettings } from '../../../public/paint/modules/tool-settings.js';
import { PaintRangeField } from './PaintRangeField';
import { PaintSmartControls } from './PaintSmartControls';
import { PaintTextOptions } from './PaintTextOptions';
import { PaintInpaintOptions } from './PaintInpaintOptions';
import { paintLanguage } from './paint-language';
import { retouchCopy, settingLabel, settingLanguage } from './retouch-copy';
import { uiText } from './ui-text';

export function PaintToolProperties({ controls }: { controls?: PropertyPanelControls }) {
  const { panel } = uiText();
  return (
    <>
      <label id="colorOption" hidden={controls?.hidden.colorOption}>
        {controls?.tool('color') ?? (
          <>
            {panel.color} <input id="color" type="color" defaultValue={colorSetting.initial} />
          </>
        )}
      </label>
      <PaintRangeField id="size" controls={controls} />
      <PaintRangeField id="opacity" controls={controls} />
      <PaintTextOptions controls={controls} />
      <label id="selectionModeOption" hidden={controls?.hidden.selectionModeOption ?? true}>
        {panel.mode}
        {controls?.advanced('selectionMode') ?? <InitialAdvancedSetting id="selectionMode" />}
      </label>
      <label id="selectionFeatherOption" hidden={controls?.hidden.selectionFeatherOption ?? true}>
        {panel.selectionFeather}
        {controls?.advanced('selectionFeather') ?? <InitialAdvancedSetting id="selectionFeather" />}
      </label>
      <PaintInpaintOptions controls={controls} />
      <PaintRangeField id="brushFeather" controls={controls} />
      <PaintRangeField id="feather" hidden controls={controls} />
      <PaintRangeField id="strength" hidden controls={controls} />
      <label id="retouchToneOption" lang={paintLanguage()} hidden={controls?.hidden.retouchToneOption ?? true}>
        {retouchCopy().range}
        {controls?.advanced('retouchTone') ?? <InitialAdvancedSetting id="retouchTone" />}
      </label>
      <PaintRangeField id="tolerance" hidden controls={controls} />
      <label id="moveAutoSelectOption" hidden={controls?.hidden.moveAutoSelectOption ?? true}>
        {controls?.advanced('moveAutoSelect') ?? <InitialAdvancedSetting id="moveAutoSelect" />} {panel.autoSelect}
      </label>
      {controls?.action('centerMoveLayer') ?? <InitialPropertyAction id="centerMoveLayer" />}
      <PaintSmartControls controls={controls} />
      {toggleSettings.map((setting) => (
        <label
          key={setting.id}
          id={setting.id + 'Option'}
          lang={settingLanguage(setting.id)}
          hidden={controls?.hidden[setting.id + 'Option'] ?? true}
        >
          {controls?.tool(setting.id) ?? (
            <>
              <input id={setting.id} type="checkbox" defaultChecked={setting.initial} />
              {settingLabel(setting)}
            </>
          )}
        </label>
      ))}
      {controls?.action('sample') ?? <InitialPropertyAction id="sample" />}
    </>
  );
}
