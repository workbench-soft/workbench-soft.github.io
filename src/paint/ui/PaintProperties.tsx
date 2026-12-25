import { PaintLayers } from './PaintLayers';
import { PaintToolProperties } from './PaintToolProperties';
import { PaintAlignmentSelection } from './PaintAlignmentSelection';
import type { PropertyPanelControls, PropertyPresentationState } from './property-panel-types';
import { toolTitle } from './tool-title';
import { translate } from './translate';
import { uiText } from './ui-text';

export function PaintPropertyContents({
  controls,
  presentation,
}: {
  controls?: PropertyPanelControls;
  presentation?: PropertyPresentationState;
}) {
  return (
    <>
      <div className="eyebrow section-label">{uiText().panel.instrument}</div>
      <h2 id="toolName">{presentation ? toolTitle(presentation.tool, presentation.name) : 'Brush'}</h2>
      <p id="toolGuide" className="guide">
        {translate(presentation?.guide ?? '').text}
      </p>
      <h3 className="eyebrow section-label">{uiText().panel.properties}</h3>
      <PaintToolProperties controls={controls} />
      <PaintAlignmentSelection controls={controls} />
      <div id="cloneState" hidden={presentation?.tool !== 'clone'} role="status">
        {translate(presentation?.cloneMessage ?? '').text}
      </div>
    </>
  );
}

export function PaintProperties() {
  return (
    <aside className="options" aria-label="Tool options" data-paint-shell="properties">
      <PaintPropertyContents />
      <PaintLayers />
    </aside>
  );
}
