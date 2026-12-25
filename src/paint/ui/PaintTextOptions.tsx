import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';
import { uiText } from './ui-text';

export function PaintTextOptions({ controls }: { controls?: PropertyPanelControls }) {
  const { panel } = uiText();
  return (
    <div id="textOptions" hidden={controls?.hidden.textOptions ?? true}>
      <label htmlFor="textContent">{panel.text}</label>
      {controls?.advanced('textContent') ?? <InitialAdvancedSetting id="textContent" />}
      <label>
        {panel.font}
        {controls?.advanced('textFont') ?? <InitialAdvancedSetting id="textFont" />}
        <datalist id="textFonts">
          {['sans-serif', 'serif', 'monospace'].map((font) => (
            <option key={font} value={font} />
          ))}
        </datalist>
      </label>
      <label>
        {controls?.advanced('textBold') ?? <InitialAdvancedSetting id="textBold" />} {panel.bold}
      </label>
      <label>
        {controls?.advanced('textItalic') ?? <InitialAdvancedSetting id="textItalic" />} {panel.italic}
      </label>
    </div>
  );
}
