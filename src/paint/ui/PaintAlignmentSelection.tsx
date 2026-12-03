import { InitialPropertyAction } from './PropertyAction';
import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';

export function PaintAlignmentSelection({ controls }: { controls?: PropertyPanelControls }) {
  return (
    <>
      <div className="eyebrow section-label">Alignment</div>
      <label>Smart snapping {controls?.advanced('snapEnabled') ?? <InitialAdvancedSetting id="snapEnabled" />}</label>
      <label>Rulers {controls?.advanced('rulersEnabled') ?? <InitialAdvancedSetting id="rulersEnabled" />}</label>
      <label>Smart guides {controls?.advanced('guidesEnabled') ?? <InitialAdvancedSetting id="guidesEnabled" />}</label>
      <label>Canvas margin (px) {controls?.advanced('snapMargin') ?? <InitialAdvancedSetting id="snapMargin" />}</label>
      <p className="guide">
        Align to canvas edges, centers, margins and visible layers. Hold Alt while dragging to bypass snapping.
      </p>
      <label>
        Guide axis
        {controls?.advanced('guideAxis') ?? <InitialAdvancedSetting id="guideAxis" />}
      </label>
      <label>
        Guide position (px) {controls?.advanced('guidePosition') ?? <InitialAdvancedSetting id="guidePosition" />}
      </label>
      {controls?.action('addGuide') ?? <InitialPropertyAction id="addGuide" />}
      {controls?.action('clearGuides') ?? <InitialPropertyAction id="clearGuides" />}
      <div className="eyebrow section-label">Selection</div>
      {controls?.action('liftCopy') ?? <InitialPropertyAction id="liftCopy" />}
      <label>
        Use solid background instead of automatic repair
        {controls?.advanced('liftFill') ?? <InitialAdvancedSetting id="liftFill" />}
      </label>
      <label id="liftColorOption" hidden={controls?.hidden.liftColorOption ?? true}>
        Background color {controls?.advanced('liftColor') ?? <InitialAdvancedSetting id="liftColor" />}
      </label>
      {controls?.action('liftCut') ?? <InitialPropertyAction id="liftCut" />}
      {controls?.action('editText') ?? <InitialPropertyAction id="editText" />}
      {controls?.action('all') ?? <InitialPropertyAction id="all" />}
      {controls?.action('invert') ?? <InitialPropertyAction id="invert" />}
      {controls?.action('deselect') ?? <InitialPropertyAction id="deselect" />}
      {controls?.action('clear') ?? <InitialPropertyAction id="clear" />}
      {controls?.action('aiFillSelection') ?? <InitialPropertyAction id="aiFillSelection" />}
    </>
  );
}
