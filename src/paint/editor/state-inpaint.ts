import type { InpaintActions } from '../ui/inpaint-dialog-types';
import type { EditorInpaintDialog, EditorInpaintForm } from './inpaint-types';

// Initialized in dependency order by the editor entry point.
class InpaintState {
  declare nativeAiDialog: HTMLDialogElement | null;
  declare nativeAiEvents: AbortController;
  declare aiDialog: EditorInpaintDialog;
  declare aiRequest: AbortController | null;
  aiRelease: (() => void) | null = null;
  declare aiFloating: boolean;
  declare aiStatusRequest: AbortController | null;
  declare aiFormState: EditorInpaintForm;
  declare inpaintActions: InpaintActions;
}

export const inpaint = new InpaintState();
