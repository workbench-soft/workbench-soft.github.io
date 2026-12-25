import { InitialPropertyAction } from './PropertyAction';
import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';
import { uiText } from './ui-text';

export function PaintAlignmentSelection({ controls }: { controls?: PropertyPanelControls }) {
  const { panel, guide } = uiText();
  return (
    <>
      <h3 className="eyebrow section-label">{panel.alignment}</h3>
      <label>
        {panel.snapping} {controls?.advanced('snapEnabled') ?? <InitialAdvancedSetting id="snapEnabled" />}
      </label>
      <label>
        {panel.rulers} {controls?.advanced('rulersEnabled') ?? <InitialAdvancedSetting id="rulersEnabled" />}
      </label>
      <label>
        {panel.smartGuides} {controls?.advanced('guidesEnabled') ?? <InitialAdvancedSetting id="guidesEnabled" />}
      </label>
      <label>
        {panel.margin} {controls?.advanced('snapMargin') ?? <InitialAdvancedSetting id="snapMargin" />}
      </label>
      <p className="guide">{guide.alignHelp}</p>
      <label>
        {panel.guideAxis}
        {controls?.advanced('guideAxis') ?? <InitialAdvancedSetting id="guideAxis" />}
      </label>
      <label>
        {panel.guidePosition} {controls?.advanced('guidePosition') ?? <InitialAdvancedSetting id="guidePosition" />}
      </label>
      {controls?.action('addGuide') ?? <InitialPropertyAction id="addGuide" />}
      {controls?.action('clearGuides') ?? <InitialPropertyAction id="clearGuides" />}
      <h3 className="eyebrow section-label">{panel.selection}</h3>
      {controls?.action('liftCopy') ?? <InitialPropertyAction id="liftCopy" />}
      <label>
        {panel.solidBackground}
        {controls?.advanced('liftFill') ?? <InitialAdvancedSetting id="liftFill" />}
      </label>
      <label id="liftColorOption" hidden={controls?.hidden.liftColorOption ?? true}>
        {panel.backgroundColor} {controls?.advanced('liftColor') ?? <InitialAdvancedSetting id="liftColor" />}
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
