import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';

export function PaintTextOptions({ controls }: { controls?: PropertyPanelControls }) {
  return (
    <div id="textOptions" hidden={controls?.hidden.textOptions ?? true}>
      <label htmlFor="textContent">Text</label>
      {controls?.advanced('textContent') ?? <InitialAdvancedSetting id="textContent" />}
      <label>
        Font
        {controls?.advanced('textFont') ?? <InitialAdvancedSetting id="textFont" />}
        <datalist id="textFonts">
          {['sans-serif', 'serif', 'monospace'].map((font) => (
            <option key={font} value={font} />
          ))}
        </datalist>
      </label>
      <label>{controls?.advanced('textBold') ?? <InitialAdvancedSetting id="textBold" />} Bold</label>
      <label>{controls?.advanced('textItalic') ?? <InitialAdvancedSetting id="textItalic" />} Italic</label>
    </div>
  );
}
