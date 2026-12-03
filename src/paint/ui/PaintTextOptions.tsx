import type { PropertyPanelControls } from './property-panel-types';

export function PaintTextOptions({ controls }: { controls?: PropertyPanelControls }) {
  return (
      <div id="textOptions" hidden={controls?.hidden.textOptions ?? true}>
        <label htmlFor="textContent">Text</label>
        {controls?.advanced('textContent') ?? <textarea id="textContent" rows={3} placeholder="Type your text, then click the image" />}
        <label>
          Font
          {controls?.advanced('textFont') ?? <input id="textFont" type="text" list="textFonts" defaultValue="sans-serif" />}
          <datalist id="textFonts">
            {['sans-serif', 'serif', 'monospace'].map((font) => (
              <option key={font} value={font} />
            ))}
          </datalist>
        </label>
        <label>
          {controls?.advanced('textBold') ?? <input id="textBold" type="checkbox" />} Bold
        </label>
        <label>
          {controls?.advanced('textItalic') ?? <input id="textItalic" type="checkbox" />} Italic
        </label>
      </div>
  );
}
