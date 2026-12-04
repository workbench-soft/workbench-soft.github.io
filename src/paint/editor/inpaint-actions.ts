import { inpaint } from './state-inpaint.js';
import { cancelAi } from './inpaint-dialog.js';
import { generateInpaint } from './inpaint-generate.js';
import { requiredElement } from './dom.js';

export function initializeInpaintActions() {
  inpaint.inpaintActions = {
    setMode: (mode) => inpaint.aiFormState.setField('mode', mode),
    setBlend: (blend) => inpaint.aiFormState.setField('blend', blend),
    setPrompt: (prompt) => inpaint.aiFormState.setField('prompt', prompt),
    cancel: cancelAi,
    generate: generateInpaint,
  };
  if (inpaint.nativeAiDialog) {
    const mode = requiredElement('aiMode', HTMLSelectElement);
    const blend = requiredElement('aiBlend', HTMLSelectElement);
    const prompt = requiredElement('aiPrompt', HTMLTextAreaElement);
    mode.onchange = () => inpaint.inpaintActions.setMode(mode.value);
    blend.onchange = () => inpaint.inpaintActions.setBlend(blend.value);
    prompt.oninput = () => inpaint.inpaintActions.setPrompt(prompt.value);
    requiredElement('aiCancel', HTMLButtonElement).onclick = inpaint.inpaintActions.cancel;
    requiredElement('aiForm', HTMLFormElement).onsubmit = (event) => {
      event.preventDefault();
      void inpaint.inpaintActions.generate();
    };
  }
}
