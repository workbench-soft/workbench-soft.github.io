import { useSyncExternalStore } from 'react';
import type { StoreApi } from 'zustand/vanilla';
import { AdvancedSetting } from './AdvancedSetting';
import { PropertyAction } from './PropertyAction';
import { ToolSetting } from './ToolSettings';
import { PaintPropertyContents } from './PaintProperties';
import type { AdvancedField, AdvancedSettingsPort, AdvancedSettingsState } from './advanced-settings-types';
import type { PropertyActionsPort, PropertyActionsState } from './property-actions-types';
import type { ToolSettingsPort, ToolSettingsState } from './tool-settings-types';
import type { PropertyPresentationPort } from './property-panel-types';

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

type Props = { ports: PropertyPanelPorts; stores: PropertyPanelStores; fields: Record<string, AdvancedField> };

export function PropertyPanel({ ports, stores, fields }: Props) {
  const presentation = useSyncExternalStore(ports.presentation.subscribe, ports.presentation.getSnapshot);
  return (
    <PaintPropertyContents
      presentation={presentation}
      controls={{
        hidden: presentation.hidden,
        smartProgress: presentation.smartProgress,
        tool: (id) => <ToolSetting id={id} port={ports.tool} store={stores.tool} />,
        advanced: (id) => <AdvancedSetting field={fields[id]} port={ports.advanced} store={stores.advanced} />,
        action: (id) => <PropertyAction id={id} port={ports.actions} store={stores.actions} />,
      }}
    />
  );
}
