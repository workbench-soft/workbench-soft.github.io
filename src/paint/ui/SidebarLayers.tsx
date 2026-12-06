import { memo } from 'react';
import { EditorStatus } from './EditorStatus';
import type { EditorStatusPort } from './editor-status-types';
import type { StoreApi } from 'zustand/vanilla';
import { PaintLayersContents } from './PaintLayers';
import { LayerProperties } from './LayerProperties';
import { LayerList } from './LayerList';
import { LayerActionButtons } from './LayerActionButtons';
import { PropertyAction } from './PropertyAction';
import type { LayerPort, LayerListState } from './layer-types';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';
import type { PropertyActionsPort, PropertyActionsState } from './property-actions-types';

type Props = {
  list: LayerPort;
  controls: LayerControlsPort;
  actions: PropertyActionsPort;
  rows: StoreApi<LayerListState>;
  properties: StoreApi<LayerControlsState>;
  buttons: StoreApi<PropertyActionsState>;
  status: EditorStatusPort;
};

export const SidebarLayers = memo(function SidebarLayers({
  list,
  controls,
  actions,
  rows,
  properties,
  buttons,
  status,
}: Props) {
  return (
    <section className="layer-panel" aria-label="Layers">
      <PaintLayersContents
        properties={<LayerProperties port={controls} store={properties} />}
        list={<LayerList port={list} store={rows} />}
        actions={<LayerActionButtons port={controls} store={properties} />}
        projectActions={['layerImport', 'projectSave', 'projectOpen'].map((id) => (
          <PropertyAction key={id} id={id} port={actions} store={buttons} />
        ))}
        status={<EditorStatus id="recoveryStatus" port={status} />}
        openLayerFile={controls.commands.openLayerFile}
        openProjectFile={controls.commands.openProjectFile}
      />
    </section>
  );
});
