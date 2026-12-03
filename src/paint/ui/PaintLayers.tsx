const blends = [
  ['source-over', 'Normal'],
  ['multiply', 'Multiply'],
  ['screen', 'Screen'],
  ['overlay', 'Overlay'],
  ['darken', 'Darken'],
  ['lighten', 'Lighten'],
  ['color-dodge', 'Color dodge'],
  ['color-burn', 'Color burn'],
  ['hard-light', 'Hard light'],
  ['soft-light', 'Soft light'],
  ['difference', 'Difference'],
  ['exclusion', 'Exclusion'],
  ['hue', 'Hue'],
  ['saturation', 'Saturation'],
  ['color', 'Color'],
  ['luminosity', 'Luminosity'],
] as const;

export function PaintLayers() {
  return (
    <section className="layer-panel" aria-label="Layers">
      <div className="eyebrow">Layers</div>
      <label>
        Blend
        <select id="layerBlend" defaultValue="source-over">
          {blends.map(([value, label]) => (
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
      <div className="layer-list" id="layerList" role="list" aria-label="Layer stack" />
      <div className="layer-actions">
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
      </div>
      <div className="layer-actions">
        <button id="layerImport">Import layer</button>
        <button id="projectSave">Save project</button>
        <button id="projectOpen">Open project</button>
      </div>
      <p className="guide" id="recoveryStatus" role="status">
        Checking browser storage…
      </p>
      <input id="layerFile" type="file" accept="image/*" hidden />
      <input id="projectFile" type="file" accept=".paint.json,application/json" hidden />
      <p className="guide">Top layers cover lower layers. Drag to reorder; double-click a name to rename.</p>
    </section>
  );
}
