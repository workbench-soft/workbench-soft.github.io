import { memo, useRef } from 'react';
import { EditorStatus } from './EditorStatus';
import type { EditorStatusPort } from './editor-status-types';
import type { StoreApi } from 'zustand/vanilla';
import { PaintLayersContents } from './PaintLayers';
import { LayerProperties } from './LayerProperties';
import { LayerOrderResult } from './LayerOrderResult';
import { LayerList } from './LayerList';
import { LayerActionButtons } from './LayerActionButtons';
import { PropertyAction } from './PropertyAction';
import type { LayerPort, LayerListState } from './layer-types';
import type { LayerControlsPort, LayerControlsState } from './layer-controls-types';
import type { PropertyActionsPort, PropertyActionsState } from './property-actions-types';
import { uiText } from './ui-text';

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
  const layerPicker = useRef<HTMLInputElement>(null);
  const projectPicker = useRef<HTMLInputElement>(null);
  const action = { port: actions, store: buttons };
  return (
    <section className="layer-panel" aria-label={uiText().layer.layers}>
      <PaintLayersContents
        properties={<LayerProperties port={controls} store={properties} />}
        list={<LayerList port={list} store={rows} />}
        actions={<LayerActionButtons port={controls} store={properties} />}
        projectActions={
          <>
            <PropertyAction id="layerImport" {...action} run={() => layerPicker.current?.click()} />
            <PropertyAction id="projectSave" {...action} />
            <PropertyAction id="projectOpen" {...action} run={() => projectPicker.current?.click()} />
          </>
        }
        status={<EditorStatus id="recoveryStatus" port={status} />}
        openLayerFile={controls.commands.openLayerFile}
        openProjectFile={controls.commands.openProjectFile}
        layerPicker={layerPicker}
        projectPicker={projectPicker}
      />
      <LayerOrderResult store={rows} />
    </section>
  );
});
