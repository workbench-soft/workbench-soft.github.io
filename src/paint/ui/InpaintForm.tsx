import type { InpaintActions } from './inpaint-dialog-types';

// Inputs remain stable while the engine owns request and mask state.
export function InpaintForm({ actions }: { actions: InpaintActions }) {
  return (
    <form
      id="aiForm"
      data-paint-react=""
      onSubmit={(event) => {
        event.preventDefault();
        void actions.generate();
      }}
    >
      <label>
        Method
        <select id="aiMode" defaultValue="local" onChange={actions.updateMode}>
          <option value="local">Local repair (smooth, free)</option>
          <option value="texture">Local repair (texture, free)</option>
          <option id="aiGeminiOption" value="gemini" disabled hidden>
            Gemini (private)
          </option>
        </select>
      </label>
      <p className="guide" id="aiModeGuide">
        Reconstruct simple backgrounds from surrounding pixels. No upload or account required.
      </p>
      <label id="aiBlendField" hidden>
        Edge blending
        <select id="aiBlend" defaultValue="auto">
          <option value="gentle">Gentle</option>
          <option value="auto">Automatic</option>
          <option value="strong">Strong</option>
          <option value="off">Off (preserve sharp edges)</option>
        </select>
      </label>
      <label id="aiPromptField" hidden>
        Prompt
        <textarea id="aiPrompt" maxLength={2000} placeholder="Replace the selected object with a red rose…" />
      </label>
      <p className="guide">
        Edges blend automatically into the surroundings. Leave a little background inside the selection for best
        results.
      </p>
      <p className="guide">Only selected pixels on the active layer will change.</p>
      <p id="aiStatus" role="status" aria-live="polite" />
      <div className="dialog-actions">
        <button id="aiCancel" type="button" onClick={actions.cancel}>
          Cancel
        </button>
        <button className="primary" id="aiGenerate" type="submit">
          Repair
        </button>
      </div>
    </form>
  );
}
