import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { models } from './state-models.js';
import { ui } from './state-ui.js';
import { upscale } from './state-upscale.js';
import { closeUpscale, openUpscale } from './upscale-dialog.js';
import { modelAction } from './model-manager.js';
import { activateTool, releaseNativePalette } from './native-palette.js';
import { publishToolPalette } from '../../../public/paint/modules/tool-palette-port.js';

export function initializePublishTools() {
  inpaint.aiDialog.publish(document, inpaint.inpaintActions, inpaint.aiFormState, () => {
    inpaint.nativeAiEvents.abort();
    for (const [id, event] of [
      ['aiMode', 'onchange'],
      ['aiBlend', 'onchange'],
      ['aiPrompt', 'oninput'],
      ['aiCancel', 'onclick'],
      ['aiForm', 'onsubmit'],
    ] as const) {
      const node = inpaint.nativeAiDialog?.querySelector('#' + id);
      if (node instanceof HTMLElement) node[event] = null;
    }
    inpaint.nativeAiDialog = null;
  });
  upscale.upscaleDialog.publish(
    document,
    closeUpscale,
    upscale.upscaleActions,
    { ...models.modelView, activate: modelAction },
    upscale.upscaleFeedback,
    upscale.upscaleSettings,
    upscale.upscaleResultView,
    () => {
      upscale.releaseNativeUpscaleActions();
      upscale.nativeUpscaleEvents.abort();
      upscale.nativeUpscaleDialog = null;
    },
  );
  ui.toolPalettePort = publishToolPalette(
    document,
    { activate: activateTool, upscale: openUpscale },
    input.tool,
    releaseNativePalette,
  );
}
