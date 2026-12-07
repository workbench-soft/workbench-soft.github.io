export type InpaintMode = { mode: 'modal' } | { mode: 'floating'; anchor: { x: number; y: number } };
export type InpaintActions = {
  setMode: (mode: string) => void;
  setBlend: (blend: string) => void;
  setPrompt: (prompt: string) => void;
  cancel: () => void;
  generate: () => Promise<void>;
};
export type InpaintPreview = {
  before: string;
  after: string;
  labels: { before: string; after: string; apply: string; review: string };
  apply: () => void;
};
export type InpaintFormSnapshot = {
  preview: InpaintPreview | null;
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
