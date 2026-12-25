import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { StoreApi } from 'zustand/vanilla';
import { AdvancedSetting } from './AdvancedSetting';
import { PropertyAction } from './PropertyAction';
import { ToolSetting } from './ToolSettings';
import { PaintPropertyContents } from './PaintProperties';
import { firstStrength } from './first-strength';
import type { AdvancedSettingsPort, AdvancedSettingsState } from './advanced-settings-types';
import type { PropertyActionsPort, PropertyActionsState } from './property-actions-types';
import type { ToolSettingsPort, ToolSettingsState } from './tool-settings-types';
import type { PropertyPresentationPort } from './property-panel-types';
import { keyText } from './tool-title';
import { translate } from './translate';
import { uiLanguage } from './ui-text';

export type PropertyPanelPorts = {
  tool: ToolSettingsPort;
  advanced: AdvancedSettingsPort;
  actions: PropertyActionsPort;
  presentation: PropertyPresentationPort;
};

export type PropertyPanelStores = {
  tool: StoreApi<ToolSettingsState>;
  advanced: StoreApi<AdvancedSettingsState>;
  actions: StoreApi<PropertyActionsState>;
};

type Props = { ports: PropertyPanelPorts; stores: PropertyPanelStores; modifierHost?: HTMLElement | null };

export function PropertyPanel({ ports, stores, modifierHost }: Props) {
  const presentation = useSyncExternalStore(ports.presentation.subscribe, ports.presentation.getSnapshot);
  const strength = useRef<ReturnType<typeof firstStrength>>(null);
  useLayoutEffect(() => {
    const offers = (strength.current = firstStrength(ports.tool));
    return () => void offers.stop();
  }, [ports.tool]);
  // Strength shows for the retouch brushes, and the tonal range only for Dodge and Burn.
  const { strengthOption, retouchToneOption } = presentation.hidden;
  useLayoutEffect(() => {
    if (strengthOption === false) strength.current?.offer(retouchToneOption === false);
  }, [strengthOption, retouchToneOption]);
  return (
    <>
      <PaintPropertyContents
        presentation={presentation}
        controls={{
          hidden: presentation.hidden,
          smartProgress: presentation.smartProgress,
          tool: (id) => <ToolSetting id={id} port={ports.tool} store={stores.tool} />,
          advanced: (id) => <AdvancedSetting id={id} port={ports.advanced} store={stores.advanced} />,
          action: (id) => <PropertyAction id={id} port={ports.actions} store={stores.actions} />,
        }}
      />
      {modifierHost &&
        createPortal(
          presentation.hints.map(([modifier, key, label]) => (
            <span
              key={modifier + key + label}
              lang={uiLanguage()}
              data-modifier={modifier}
              data-active={String(presentation.modifiers[modifier])}
            >
              <kbd>{keyText(key)}</kbd>
              {translate(label).text}
            </span>
          )),
          modifierHost,
        )}
    </>
  );
}
