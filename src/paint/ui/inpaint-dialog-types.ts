export type InpaintMode = { mode: 'modal' } | { mode: 'floating'; anchor: { x: number; y: number } };
export type InpaintActions = {
  setMode: (mode: string) => void;
  setBlend: (blend: string) => void;
  setPrompt: (prompt: string) => void;
  cancel: () => void;
  generate: () => Promise<void>;
};
export type InpaintFormSnapshot = {
  mode: string;
  blend: string;
  prompt: string;
  busy: boolean;
  status: string;
  geminiAvailable: boolean;
  geminiVisible: boolean;
  geminiReason: string;
  guide: string;
  generateDisabled: boolean;
};
export type InpaintFormState = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => InpaintFormSnapshot;
};
export type InpaintDialogPort = {
  register: (show: (state: InpaintMode | null) => void) => boolean;
  cancel: () => void;
  actions: InpaintActions;
  formState: InpaintFormState;
};
