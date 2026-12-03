import { PaintTextOptions } from './PaintTextOptions';
import { PaintInpaintOptions } from './PaintInpaintOptions';
import type { PropertyPanelControls } from './property-panel-types';
import { colorSetting, toggleSettings } from '../../../public/paint/modules/tool-settings.js';
import { PaintRangeField } from './PaintRangeField';
import { PaintSmartControls } from './PaintSmartControls';

export function PaintToolProperties({ controls }: { controls?: PropertyPanelControls }) {
  return (
    <>
      <label id="colorOption" hidden={controls?.hidden.colorOption}>
        {controls?.tool('color') ?? (
          <>
            {colorSetting.label} <input id="color" type="color" defaultValue={colorSetting.initial} />
          </>
        )}
      </label>
      {controls ? (
        <label id="sizeOption" hidden={controls.hidden.sizeOption}>
          {controls.tool('size')}
        </label>
      ) : (
        <PaintRangeField id="size" />
      )}
      {controls ? (
        <label id="opacityOption" hidden={controls.hidden.opacityOption}>
          {controls.tool('opacity')}
        </label>
      ) : (
        <PaintRangeField id="opacity" />
      )}
      <PaintTextOptions controls={controls} />
      <label id="selectionModeOption" hidden={controls?.hidden.selectionModeOption ?? true}>
        Mode
        {controls?.advanced('selectionMode') ?? (
<select id="selectionMode" defaultValue="replace">
          <option value="replace">Replace</option>
          <option value="add">Add</option>
          <option value="subtract">Subtract</option>
        </select>
)}
      </label>
      <PaintInpaintOptions controls={controls} />
      {controls ? (
        <label id="brushFeatherOption" hidden={controls.hidden.brushFeatherOption}>
          {controls.tool('brushFeather')}
        </label>
      ) : (
        <PaintRangeField id="brushFeather" />
      )}
      {controls ? (
        <label id="featherOption" hidden={controls.hidden.featherOption}>
          {controls.tool('feather')}
        </label>
      ) : (
        <PaintRangeField id="feather" hidden />
      )}
      {controls ? (
        <label id="toleranceOption" hidden={controls.hidden.toleranceOption}>
          {controls.tool('tolerance')}
        </label>
      ) : (
        <PaintRangeField id="tolerance" hidden />
      )}
      <label id="moveAutoSelectOption" hidden={controls?.hidden.moveAutoSelectOption ?? true}>
        {controls?.advanced('moveAutoSelect') ?? <input id="moveAutoSelect" type="checkbox" defaultChecked />} Auto-select layer
      </label>
      {controls?.action('centerMoveLayer') ?? (
<button id="centerMoveLayer" type="button" hidden>
        Center layer on canvas
      </button>
)}
      <PaintSmartControls controls={controls} />
      {toggleSettings.map((setting) => (
        <label key={setting.id} id={setting.id + 'Option'} hidden={controls?.hidden[setting.id + 'Option'] ?? true}>
          {controls?.tool(setting.id) ?? (
            <>
              <input id={setting.id} type="checkbox" defaultChecked={setting.initial} />
              {setting.label}
            </>
          )}
        </label>
      ))}
      {controls?.action('sample') ?? (
<button id="sample" hidden>
        Set clone source
      </button>
)}
    </>
  );
}
