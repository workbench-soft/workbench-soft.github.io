import { InitialPropertyAction } from './PropertyAction';
import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';
import { PaintRangeField } from './PaintRangeField';

export function PaintInpaintOptions({ controls }: { controls?: PropertyPanelControls }) {
  return (
    <div id="inpaintOptions" hidden={controls?.hidden.inpaintOptions ?? true}>
      <label>
        Mask mode
        {controls?.advanced('inpaintMaskMode') ?? <InitialAdvancedSetting id="inpaintMaskMode" />}
      </label>
      <PaintRangeField id="inpaintFeather" option={false} controls={controls} />
      {controls?.action('inpaintOpen') ?? <InitialPropertyAction id="inpaintOpen" />}
      {controls?.action('inpaintClear') ?? <InitialPropertyAction id="inpaintClear" />}
    </div>
  );
}
