import { PaintLayers } from './PaintLayers';
import { PaintToolProperties } from './PaintToolProperties';
import { PaintAlignmentSelection } from './PaintAlignmentSelection';
import type { PropertyPanelControls, PropertyPresentationState } from './property-panel-types';

export function PaintPropertyContents({
  controls,
  presentation,
}: {
  controls?: PropertyPanelControls;
  presentation?: PropertyPresentationState;
}) {
  return (
    <>
      <div className="eyebrow section-label">Instrument</div>
      <h2 id="toolName">{presentation?.name ?? 'Brush'}</h2>
      <p id="toolGuide" className="guide">
        {presentation?.guide ?? ''}
      </p>
      <div className="eyebrow section-label">Properties</div>
      <PaintToolProperties controls={controls} />
      <PaintAlignmentSelection controls={controls} />
      <div id="cloneState" hidden={presentation?.tool !== 'clone'} role="status">
        {presentation?.cloneMessage}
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
