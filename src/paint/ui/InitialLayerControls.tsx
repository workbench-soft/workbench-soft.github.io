import { InitialPropertyAction } from './PropertyAction';
export { InitialLayerActions } from './LayerActionButtons';
import { LayerFields } from './LayerProperties';

export function InitialLayerProperties() {
  return <LayerFields />;
}

export function InitialProjectActions() {
  return (
    <>
      <InitialPropertyAction id="layerImport" />
      <InitialPropertyAction id="projectSave" />
      <InitialPropertyAction id="projectOpen" />
    </>
  );
}
