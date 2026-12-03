export type HistoryAvailability = { canUndo: boolean; canRedo: boolean };

export type FileCommandPort = {
  commands: {
    newImage: () => unknown;
    openPicker: () => unknown;
    download: () => unknown;
    undo: () => unknown;
    redo: () => unknown;
  };
  getHistory: () => HistoryAvailability;
  subscribe: (listener: (history: HistoryAvailability) => void) => () => unknown;
};

export const fileActionIds = ['new', 'open', 'undo', 'redo', 'save'] as const;
export type FileActionId = (typeof fileActionIds)[number];
