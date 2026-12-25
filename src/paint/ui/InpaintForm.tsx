import { useEffect, useRef, useSyncExternalStore } from 'react';
import { InpaintPreviewImages } from './InpaintPreviewImages';
import type { InpaintActions, InpaintFormState } from './inpaint-dialog-types';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { uiText } from './ui-text';

export function InpaintForm({ actions, formState }: { actions: InpaintActions; formState: InpaintFormState }) {
  const text = uiText().inpaint;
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
        {text.method}
        <select
          id="aiMode"
          aria-describedby="aiModeGuide"
          value={state.mode}
          disabled={state.busy}
          onChange={(e) => actions.setMode(e.target.value)}
        >
          <option value="local">{text.local}</option>
          <option value="texture">{text.texture}</option>
          <option
            id="aiGeminiOption"
            value="gemini"
            disabled={!state.geminiAvailable}
            hidden={!state.geminiVisible}
            title={translate(state.geminiReason).text}
          >
            {text.gemini}
          </option>
        </select>
      </label>
      <p className="guide" id="aiModeGuide" role="status">
        {translate(state.guide).text}
      </p>
      <label id="aiBlendField" hidden={state.mode === 'local'}>
        {text.blend}
        <select
          id="aiBlend"
          value={state.blend}
          disabled={state.busy}
          onChange={(e) => actions.setBlend(e.target.value)}
        >
          <option value="gentle">{text.gentle}</option>
          <option value="auto">{text.auto}</option>
          <option value="strong">{text.strong}</option>
          <option value="off">{text.off}</option>
        </select>
      </label>
      <label id="aiPromptField" hidden={state.mode !== 'gemini'}>
        {text.prompt}
        <textarea
          id="aiPrompt"
          maxLength={2000}
          placeholder={text.promptHint}
          value={state.prompt}
          disabled={state.busy}
          required={state.mode === 'gemini'}
          onChange={(e) => actions.setPrompt(e.target.value)}
        />
      </label>
      <p className="guide">{text.edges}</p>
      <p className="guide">{text.scope}</p>
      {state.preview && <InpaintPreviewImages preview={state.preview} />}
      <p id="aiStatus" role="status" aria-live="polite">
        {translate(state.status).text}
      </p>
      <div className="dialog-actions">
        <Button variant="secondary" id="aiCancel" type="button" onClick={actions.cancel}>
          {uiText().dialog.cancel}
        </Button>
        <Button variant="primary" ref={apply} id="aiGenerate" type="submit" disabled={state.generateDisabled}>
          {state.preview?.labels.apply ?? (state.mode === 'gemini' ? text.generate : text.repair)}
        </Button>
      </div>
    </form>
  );
}
