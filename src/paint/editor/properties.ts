import { ui } from './state-ui.js';
import { requiredElement } from './dom.js';
import { changeRulers, scheduleView } from './viewport-render.js';
import { refreshSelectionActions } from './selection-state.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { changeSmartMethod } from './input-shortcuts.js';
import { createEditorStatus } from '../../../public/paint/modules/editor-status.js';
import { createPropertyPresentation } from '../../../public/paint/modules/property-presentation.js';
import { renderNativePropertyPresentation } from '../../../public/paint/modules/native-property-presentation.js';
import { createPropertyActions } from '../../../public/paint/modules/property-actions-port.js';
import { bindAdvancedSettings } from '../../../public/paint/modules/advanced-settings-port.js';
import type { EditorStatusId } from '../ui/editor-status-types';
import type { PropertyPresentationState } from '../ui/property-panel-types';
import type { PropertyButtonState } from '../ui/property-actions-types';
import type { AdvancedSettingKey, AdvancedPatch } from './setting-types';
import type { PropertyActionId } from './ui-contracts';
import { prioritizeSidebar } from './prioritize-sidebar.js';
export { advancedValue } from './advanced-values.js';

export function setAdvancedField<K extends AdvancedSettingKey>(id: K, patch: AdvancedPatch<K>) {
  ui.advancedSettingsPort.update(id, patch);
}

export function setPropertyButton(id: PropertyActionId, patch: Partial<PropertyButtonState>) {
  ui.propertyActionsPort.update(id, patch);
}

export function initializeProperties() {
  prioritizeSidebar(document);
  ui.editorStatus = createEditorStatus((id: EditorStatusId, message: string) => {
    requiredElement(id, HTMLElement).textContent = message;
  });
  ui.propertyPresentation = createPropertyPresentation(
    (state: PropertyPresentationState, previous: PropertyPresentationState) =>
      renderNativePropertyPresentation(document, state, previous),
  );
  ui.propertyActionsPort = createPropertyActions(document);
  ui.advancedSettingsPort = bindAdvancedSettings(document, {
    rulersEnabled: changeRulers,
    guidesEnabled: scheduleView,
    liftFill: refreshSelectionActions,
    inpaintMaskMode: () => refreshCloneIndicators(),
    smartMethod: changeSmartMethod,
  });
}
