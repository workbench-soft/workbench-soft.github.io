import { useEffect, useRef, useSyncExternalStore } from 'react';
import { InpaintPreviewImages } from './InpaintPreviewImages';
import type { InpaintActions, InpaintFormState } from './inpaint-dialog-types';
import { Button } from '@workbench-soft/web-ui/button';

export function InpaintForm({ actions, formState }: { actions: InpaintActions; formState: InpaintFormState }) {
  const state = useSyncExternalStore(formState.subscribe, formState.getSnapshot, formState.getSnapshot);
  const form = useRef<HTMLFormElement>(null);
  const apply = useRef<HTMLButtonElement>(null);
  const reviewing = state.preview !== null;
  // Move focus to Apply for a new review, unless it is in another part of the editor.
  useEffect(() => {
    if (!reviewing) return;
    const focused = document.activeElement;
    if (focused === document.body || form.current?.contains(focused)) apply.current?.focus({ preventScroll: true });
  }, [reviewing]);
  return (
    <form
      ref={form}
      id="aiForm"
      data-paint-react=""
      onSubmit={(event) => {
        event.preventDefault();
        void actions.generate();
      }}
    >
      <label>
        Method
        <select
          id="aiMode"
          aria-describedby="aiModeGuide"
          value={state.mode}
          disabled={state.busy}
          onChange={(e) => actions.setMode(e.target.value)}
        >
          <option value="local">Local repair (smooth, free)</option>
          <option value="texture">Local repair (texture, free)</option>
          <option
            id="aiGeminiOption"
            value="gemini"
            disabled={!state.geminiAvailable}
            hidden={!state.geminiVisible}
            title={state.geminiReason}
          >
            Gemini (private)
          </option>
        </select>
      </label>
      <p className="guide" id="aiModeGuide" role="status">
        {state.guide}
      </p>
      <label id="aiBlendField" hidden={state.mode === 'local'}>
        Edge blending
        <select
          id="aiBlend"
          value={state.blend}
          disabled={state.busy}
          onChange={(e) => actions.setBlend(e.target.value)}
        >
          <option value="gentle">Gentle</option>
          <option value="auto">Automatic</option>
          <option value="strong">Strong</option>
          <option value="off">Off (preserve sharp edges)</option>
        </select>
      </label>
      <label id="aiPromptField" hidden={state.mode !== 'gemini'}>
        Prompt
        <textarea
          id="aiPrompt"
          maxLength={2000}
          placeholder="Replace the selected object with a red rose…"
          value={state.prompt}
          disabled={state.busy}
          required={state.mode === 'gemini'}
          onChange={(e) => actions.setPrompt(e.target.value)}
        />
      </label>
      <p className="guide">
        Edges blend automatically into the surroundings. Leave a little background inside the selection for best
        results.
      </p>
      <p className="guide">Only selected pixels on the active layer will change.</p>
      {state.preview && <InpaintPreviewImages preview={state.preview} />}
      <p id="aiStatus" role="status" aria-live="polite">
        {state.status}
      </p>
      <div className="dialog-actions">
        <Button variant="secondary" id="aiCancel" type="button" onClick={actions.cancel}>
          Cancel
        </Button>
        <Button variant="primary" ref={apply} id="aiGenerate" type="submit" disabled={state.generateDisabled}>
          {state.preview?.labels.apply ?? (state.mode === 'gemini' ? 'Generate' : 'Repair')}
        </Button>
      </div>
    </form>
  );
}
