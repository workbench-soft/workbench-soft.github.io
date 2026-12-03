export function PaintSmartControls() {
  return (
    <div id="smartControls" hidden>
      <label>
        Recognition
        <select id="smartMethod" aria-describedby="smartHelp" defaultValue="fast">
          <option value="fast">Fast (text, logos, illustrations)</option>
          <option value="ai">AI (complex photos)</option>
        </select>
      </label>
      <p id="smartHelp" className="guide">
        Click an object or use arrows then Enter. Fast recognition needs no AI download. Use AI for complex photos.
      </p>
      <label htmlFor="smartX">Object X (px)</label>
      <input id="smartX" type="number" min={0} step={1} defaultValue={0} required />
      <label htmlFor="smartY">Object Y (px)</label>
      <input id="smartY" type="number" min={0} step={1} defaultValue={0} required />
      <button id="smartSelectPoint" type="button">
        Select at coordinates
      </button>
      <button id="smartCancel" type="button" disabled>
        Cancel recognition
      </button>
      <p id="smartProgress" className="guide">
        Ready
      </p>
    </div>
  );
}
