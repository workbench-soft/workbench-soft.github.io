import type { InpaintActions } from '../ui/inpaint-dialog-types';
import type { EditorInpaintDialog, EditorInpaintForm } from './inpaint-types';

// Initialized in dependency order by the editor entry point.
class InpaintState {
  nativeAiDialog!: HTMLDialogElement | null;
  nativeAiEvents!: AbortController;
  aiDialog!: EditorInpaintDialog;
  aiRequest!: AbortController | null;
  aiRelease: (() => void) | null = null;
  aiFloating!: boolean;
  aiStatusRequest!: AbortController | null;
  aiFormState!: EditorInpaintForm;
  inpaintActions!: InpaintActions;
}

export const inpaint = new InpaintState();
