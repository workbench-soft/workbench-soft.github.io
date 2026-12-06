import { InitialPropertyAction } from './PropertyAction';
import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';

export function PaintSmartControls({ controls }: { controls?: PropertyPanelControls }) {
  return (
    <div id="smartControls" hidden={controls?.hidden.smartControls ?? true}>
      <label>
        Recognition
        {controls?.advanced('smartMethod') ?? <InitialAdvancedSetting id="smartMethod" />}
      </label>
      <p id="smartHelp" className="guide">
        Click an object or use arrows then Enter. Fast recognition needs no AI download. Use AI for complex photos.
      </p>
      <label htmlFor="smartX">Object X (px)</label>
      {controls?.advanced('smartX') ?? <InitialAdvancedSetting id="smartX" />}
      <label htmlFor="smartY">Object Y (px)</label>
      {controls?.advanced('smartY') ?? <InitialAdvancedSetting id="smartY" />}
      {controls?.action('smartSelectPoint') ?? <InitialPropertyAction id="smartSelectPoint" />}
      {controls?.action('smartCancel') ?? <InitialPropertyAction id="smartCancel" />}
      <p id="smartProgress" className="guide">
        {controls?.smartProgress ?? 'Ready'}
      </p>
    </div>
  );
}
