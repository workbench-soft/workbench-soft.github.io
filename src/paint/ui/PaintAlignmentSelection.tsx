export function PaintAlignmentSelection() {
  return (
    <>
      <div className="eyebrow section-label">Alignment</div>
      <label>
        Smart snapping <input id="snapEnabled" type="checkbox" defaultChecked />
      </label>
      <label>
        Rulers <input id="rulersEnabled" type="checkbox" defaultChecked />
      </label>
      <label>
        Smart guides <input id="guidesEnabled" type="checkbox" defaultChecked />
      </label>
      <label>
        Canvas margin (px) <input id="snapMargin" type="number" min={0} max={10000} defaultValue={16} />
      </label>
      <p className="guide">
        Align to canvas edges, centers, margins and visible layers. Hold Alt while dragging to bypass snapping.
      </p>
      <label>
        Guide axis
        <select id="guideAxis" defaultValue="x">
          <option value="x">Vertical (X)</option>
          <option value="y">Horizontal (Y)</option>
        </select>
      </label>
      <label>
        Guide position (px) <input id="guidePosition" type="number" min={0} step={1} defaultValue={100} />
      </label>
      <button id="addGuide" type="button">
        Add guide
      </button>
      <button id="clearGuides" type="button">
        Clear guides
      </button>
      <div className="eyebrow section-label">Selection</div>
      <button id="liftCopy">Copy selection to layer</button>
      <label>
        Use solid background instead of automatic repair
        <input id="liftFill" type="checkbox" />
      </label>
      <label id="liftColorOption" hidden>
        Background color <input id="liftColor" type="color" defaultValue="#000000" />
      </label>
      <button id="liftCut">Move selection to layer</button>
      <button id="editText" disabled>
        Edit text layer
      </button>
      <button id="all">Select all</button>
      <button id="invert">Invert</button>
      <button id="deselect">Deselect</button>
      <button id="clear">Delete selection</button>
      <button id="aiFillSelection">Inpaint selection</button>
    </>
  );
}
