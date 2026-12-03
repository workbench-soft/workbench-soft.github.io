import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';

export function PaintAlignmentSelection({ controls }: { controls?: PropertyPanelControls }) {
  return (
    <>
      <div className="eyebrow section-label">Alignment</div>
      <label>
        Smart snapping {controls?.advanced('snapEnabled') ?? <InitialAdvancedSetting id="snapEnabled" />}
      </label>
      <label>
        Rulers {controls?.advanced('rulersEnabled') ?? <InitialAdvancedSetting id="rulersEnabled" />}
      </label>
      <label>
        Smart guides{' '}
        {controls?.advanced('guidesEnabled') ?? <InitialAdvancedSetting id="guidesEnabled" />}
      </label>
      <label>
        Canvas margin (px){' '}
        {controls?.advanced('snapMargin') ?? <InitialAdvancedSetting id="snapMargin" />}
      </label>
      <p className="guide">
        Align to canvas edges, centers, margins and visible layers. Hold Alt while dragging to bypass snapping.
      </p>
      <label>
        Guide axis
        {controls?.advanced('guideAxis') ?? <InitialAdvancedSetting id="guideAxis" />}
      </label>
      <label>
        Guide position (px){' '}
        {controls?.advanced('guidePosition') ?? <InitialAdvancedSetting id="guidePosition" />}
      </label>
      {controls?.action('addGuide') ?? (
        <button id="addGuide" type="button">
          Add guide
        </button>
      )}
      {controls?.action('clearGuides') ?? (
        <button id="clearGuides" type="button">
          Clear guides
        </button>
      )}
      <div className="eyebrow section-label">Selection</div>
      {controls?.action('liftCopy') ?? <button id="liftCopy">Copy selection to layer</button>}
      <label>
        Use solid background instead of automatic repair
        {controls?.advanced('liftFill') ?? <InitialAdvancedSetting id="liftFill" />}
      </label>
      <label id="liftColorOption" hidden={controls?.hidden.liftColorOption ?? true}>
        Background color{' '}
        {controls?.advanced('liftColor') ?? <InitialAdvancedSetting id="liftColor" />}
      </label>
      {controls?.action('liftCut') ?? <button id="liftCut">Move selection to layer</button>}
      {controls?.action('editText') ?? (
        <button id="editText" disabled>
          Edit text layer
        </button>
      )}
      {controls?.action('all') ?? <button id="all">Select all</button>}
      {controls?.action('invert') ?? <button id="invert">Invert</button>}
      {controls?.action('deselect') ?? <button id="deselect">Deselect</button>}
      {controls?.action('clear') ?? <button id="clear">Delete selection</button>}
      {controls?.action('aiFillSelection') ?? <button id="aiFillSelection">Inpaint selection</button>}
    </>
  );
}
