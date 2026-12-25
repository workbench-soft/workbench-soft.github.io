import { InitialPropertyAction } from './PropertyAction';
import { InitialAdvancedSetting } from './AdvancedSetting';
import type { PropertyPanelControls } from './property-panel-types';
import { translate } from './translate';
import { uiText } from './ui-text';

export function PaintSmartControls({ controls }: { controls?: PropertyPanelControls }) {
  const { panel, guide } = uiText();
  const progress = translate(controls?.smartProgress ?? 'Ready');
  return (
    <div id="smartControls" hidden={controls?.hidden.smartControls ?? true}>
      <label>
        {panel.recognition}
        {controls?.advanced('smartMethod') ?? <InitialAdvancedSetting id="smartMethod" />}
      </label>
      <p id="smartHelp" className="guide">
        {guide.smartHelp}
      </p>
      <label htmlFor="smartX">{panel.objectX}</label>
      {controls?.advanced('smartX') ?? <InitialAdvancedSetting id="smartX" />}
      <label htmlFor="smartY">{panel.objectY}</label>
      {controls?.advanced('smartY') ?? <InitialAdvancedSetting id="smartY" />}
      {controls?.action('smartSelectPoint') ?? <InitialPropertyAction id="smartSelectPoint" />}
      {controls?.action('smartCancel') ?? <InitialPropertyAction id="smartCancel" />}
      <p id="smartProgress" className="guide" lang={progress.lang}>
        {progress.text}
      </p>
    </div>
  );
}
