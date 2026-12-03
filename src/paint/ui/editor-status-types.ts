export type EditorStatusId = 'status' | 'dimensions' | 'recoveryStatus';

export type EditorStatusPort = {
  getValue: (id: EditorStatusId) => string;
  subscribe: (id: EditorStatusId, listener: () => void) => () => void;
};
