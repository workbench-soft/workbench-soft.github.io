import { colorSetting, toggleSettings } from '../../../public/paint/modules/tool-settings.js';
import { PaintRangeField } from './PaintRangeField';
import { PaintSmartControls } from './PaintSmartControls';

export function PaintToolProperties() {
  return (
    <>
      <label id="colorOption">
        {colorSetting.label} <input id="color" type="color" defaultValue={colorSetting.initial} />
      </label>
      <PaintRangeField id="size" />
      <PaintRangeField id="opacity" />
      <div id="textOptions" hidden>
        <label htmlFor="textContent">Text</label>
        <textarea id="textContent" rows={3} placeholder="Type your text, then click the image" />
        <label>
          Font
          <input id="textFont" type="text" list="textFonts" defaultValue="sans-serif" />
          <datalist id="textFonts">
            {['sans-serif', 'serif', 'monospace'].map((font) => (
              <option key={font} value={font} />
            ))}
          </datalist>
        </label>
        <label>
          <input id="textBold" type="checkbox" /> Bold
        </label>
        <label>
          <input id="textItalic" type="checkbox" /> Italic
        </label>
      </div>
      <label id="selectionModeOption" hidden>
        Mode
        <select id="selectionMode" defaultValue="replace">
          <option value="replace">Replace</option>
          <option value="add">Add</option>
          <option value="subtract">Subtract</option>
        </select>
      </label>
      <div id="inpaintOptions" hidden>
        <label>
          Mask mode
          <select id="inpaintMaskMode" defaultValue="add">
            <option value="add">Add to mask</option>
            <option value="subtract">Erase from mask</option>
            <option value="move">Move mask</option>
          </select>
        </label>
        <PaintRangeField id="inpaintFeather" option={false} />
        <button id="inpaintOpen" type="button">
          Edit prompt / generate
        </button>
        <button id="inpaintClear" type="button">
          Clear mask
        </button>
      </div>
      <PaintRangeField id="brushFeather" />
      <PaintRangeField id="feather" hidden />
      <PaintRangeField id="tolerance" hidden />
      <label id="moveAutoSelectOption" hidden>
        <input id="moveAutoSelect" type="checkbox" defaultChecked /> Auto-select layer
      </label>
      <button id="centerMoveLayer" type="button" hidden>
        Center layer on canvas
      </button>
      <PaintSmartControls />
      {toggleSettings.map((setting) => (
        <label key={setting.id} id={setting.id + 'Option'} hidden>
          <input id={setting.id} type="checkbox" defaultChecked={setting.initial} />
          {setting.label}
        </label>
      ))}
      <button id="sample" hidden>
        Set clone source
      </button>
    </>
  );
}
