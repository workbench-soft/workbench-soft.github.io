import { InitialPropertyAction } from './PropertyAction';
import { layerBlends } from '../../../public/paint/modules/layer-commands.js';

export function InitialLayerProperties() {
  return (
    <>
      <label>
        Blend
        <select id="layerBlend" defaultValue="source-over">
          {layerBlends.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Layer opacity <output id="layerOpacityValue">100%</output>
        <input id="layerOpacity" type="range" min={0} max={100} defaultValue={100} />
      </label>
    </>
  );
}

export function InitialLayerActions() {
  return (
    <>
      <button id="layerAdd" title="New transparent layer">
        + New
      </button>
      <button id="layerDuplicate">Duplicate</button>
      <button id="layerRename">Rename</button>
      <button id="layerDelete">Delete</button>
      <button id="layerMerge" title="Merge with the visible, unlocked normal-blend layer below">
        Merge down
      </button>
      <button id="layerUp" title="Move layer up" aria-label="Move layer up">
        ↑
      </button>
      <button id="layerDown" title="Move layer down" aria-label="Move layer down">
        ↓
      </button>
    </>
  );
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
