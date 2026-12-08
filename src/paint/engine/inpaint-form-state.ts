import type { InpaintFormSnapshot } from '../ui/inpaint-dialog-types';
import type { EditorElementLookup } from '../editor/dom-elements.js';

type FormInput = Omit<InpaintFormSnapshot, 'guide' | 'generateDisabled'>;
type FormKey = keyof InpaintFormSnapshot;
const guides: Record<string, string> = {
  local: 'Reconstruct simple backgrounds from surrounding pixels. No upload or account required. Not prompt-based.',
  texture:
    'Copy a matching intact background patch when available; otherwise blend nearby colors. Nothing is uploaded.',
  gemini:
    'Private Workbench Gemini: the selected region and surrounding context are uploaded for prompt-based editing.',
};

function derive(state: FormInput): InpaintFormSnapshot {
  return {
    ...state,
    guide: guides[state.mode],
    generateDisabled: !state.preview && (state.busy || (state.mode === 'gemini' && !state.geminiAvailable)),
  };
}

export function createInpaintFormState(renderNative: (state: InpaintFormSnapshot) => void) {
  let state = derive({
    mode: 'local',
    blend: 'auto',
    prompt: '',
    busy: false,
    preview: null,
    status: '',
    geminiAvailable: false,
    geminiVisible: false,
    geminiReason: '',
  });
  renderNative(state);
  const listeners = new Set<() => void>();
  function update(patch: Partial<InpaintFormSnapshot>) {
    if (Object.keys(patch).every((key) => Object.is(state[key as FormKey], patch[key as FormKey]))) return;
    state = derive({ ...state, ...patch });
    if (listeners.size) {
      for (const listener of listeners) listener();
    } else renderNative(state);
  }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update,
    setField(key: 'mode' | 'blend' | 'prompt', value: string) {
      if (state.busy) return;
      if (key === 'mode' && (!Object.hasOwn(guides, value) || (value === 'gemini' && !state.geminiAvailable))) return;
      if (key === 'blend' && !['gentle', 'auto', 'strong', 'off'].includes(value)) return;
      if (key === 'prompt') value = String(value).slice(0, 2000);
      if (['mode', 'blend', 'prompt'].includes(key)) update({ [key]: value });
    },
  };
}

export function renderNativeInpaintForm($: EditorElementLookup, state: InpaintFormSnapshot) {
  $('aiMode')!.value = state.mode;
  $('aiBlend')!.value = state.blend;
  $('aiPrompt')!.value = state.prompt;
  $('aiMode')!.disabled = $('aiBlend')!.disabled = $('aiPrompt')!.disabled = state.busy;
  $('aiGeminiOption')!.disabled = !state.geminiAvailable;
  $('aiGeminiOption')!.hidden = !state.geminiVisible;
  $('aiGeminiOption')!.title = state.geminiReason;
  $('aiPromptField')!.hidden = state.mode !== 'gemini';
  $('aiBlendField')!.hidden = state.mode === 'local';
  $('aiPrompt')!.required = state.mode === 'gemini';
  $('aiModeGuide')!.textContent = state.guide;
  $('aiGenerate')!.textContent = state.preview?.labels.apply ?? (state.mode === 'gemini' ? 'Generate' : 'Repair');
  $('aiGenerate')!.disabled = state.generateDisabled;
  $('aiStatus')!.textContent = state.status;
}
