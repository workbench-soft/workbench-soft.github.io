import { InitialPropertyAction } from './PropertyAction';
import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';
import { PaintRangeField } from './PaintRangeField';
import { uiText } from './ui-text';

export function PaintInpaintOptions({ controls }: { controls?: PropertyPanelControls }) {
  return (
    <div id="inpaintOptions" hidden={controls?.hidden.inpaintOptions ?? true}>
      <label>
        {uiText().panel.maskMode}
        {controls?.advanced('inpaintMaskMode') ?? <InitialAdvancedSetting id="inpaintMaskMode" />}
      </label>
      <PaintRangeField id="inpaintFeather" option={false} controls={controls} />
      {controls?.action('inpaintOpen') ?? <InitialPropertyAction id="inpaintOpen" />}
      {controls?.action('inpaintClear') ?? <InitialPropertyAction id="inpaintClear" />}
    </div>
  );
}
