import type { ChangeEvent, ReactNode, Ref } from 'react';
import { InitialLayerProperties, InitialLayerActions, InitialProjectActions } from './InitialLayerControls';
import { uiText } from './ui-text';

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
  const { layer } = uiText();
  return (
    <>
      <h2 className="eyebrow">{layer.layers}</h2>
      {properties ?? <InitialLayerProperties />}
      <div
        className="layer-list"
        id="layerList"
        role="list"
        aria-label={layer.stack}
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
      <p className="guide">{layer.help}</p>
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
