import type { PropertyPanelControls } from './property-panel-types';
import { PaintRangeField } from './PaintRangeField';

export function PaintInpaintOptions({ controls }: { controls?: PropertyPanelControls }) {
  return (
      <div id="inpaintOptions" hidden={controls?.hidden.inpaintOptions ?? true}>
        <label>
          Mask mode
          {controls?.advanced('inpaintMaskMode') ?? (
<select id="inpaintMaskMode" defaultValue="add">
            <option value="add">Add to mask</option>
            <option value="subtract">Erase from mask</option>
            <option value="move">Move mask</option>
          </select>
)}
        </label>
        {controls ? (
        <label>
          {controls.tool('inpaintFeather')}
        </label>
      ) : (
        <PaintRangeField id="inpaintFeather" option={false} />
      )}
        {controls?.action('inpaintOpen') ?? (
<button id="inpaintOpen" type="button">
          Edit prompt / generate
        </button>
)}
        {controls?.action('inpaintClear') ?? (
<button id="inpaintClear" type="button">
          Clear mask
        </button>
)}
      </div>
  );
}
