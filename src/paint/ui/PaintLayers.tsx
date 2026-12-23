import type { ChangeEvent, ReactNode, Ref } from 'react';
import { InitialLayerProperties, InitialLayerActions, InitialProjectActions } from './InitialLayerControls';

function fileChange(run?: (file: File) => void) {
  if (!run) return undefined;
  return (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (file) run(file);
  };
}

type Props = {
  properties?: ReactNode;
  list?: ReactNode;
  actions?: ReactNode;
  projectActions?: ReactNode;
  status?: ReactNode;
  openLayerFile?: (file: File) => void;
  openProjectFile?: (file: File) => void;
  layerPicker?: Ref<HTMLInputElement>;
  projectPicker?: Ref<HTMLInputElement>;
};

export function PaintLayersContents({
  properties,
  list,
  actions,
  projectActions,
  status = 'Checking browser storage…',
  openLayerFile,
  openProjectFile,
  layerPicker,
  projectPicker,
}: Props) {
  return (
    <>
      <div className="eyebrow">Layers</div>
      {properties ?? <InitialLayerProperties />}
      <div
        className="layer-list"
        id="layerList"
        role="list"
        aria-label="Layer stack"
        data-paint-react={list ? '' : undefined}
      >
        {list}
      </div>
      <div className="layer-actions">{actions ?? <InitialLayerActions />}</div>
      <div className="layer-actions">{projectActions ?? <InitialProjectActions />}</div>
      <p className="guide" id="recoveryStatus" role="status">
        {status}
      </p>
      <input
        ref={layerPicker}
        id="layerFile"
        type="file"
        accept="image/*"
        hidden
        onChange={fileChange(openLayerFile)}
      />
      <input
        ref={projectPicker}
        id="projectFile"
        type="file"
        accept=".paint.json,application/json"
        hidden
        onChange={fileChange(openProjectFile)}
      />
      <p className="guide">Top layers cover lower layers. Drag to reorder; double-click a name to rename.</p>
    </>
  );
}

export function PaintLayers() {
  return (
    <section className="layer-panel" aria-label="Layers">
      <PaintLayersContents />
    </section>
  );
}
