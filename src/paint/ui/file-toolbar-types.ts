export type HistoryAvailability = { canUndo: boolean; canRedo: boolean };

export type FileCommandPort = {
  claimReact?: () => void;
  commands: {
    newImage: () => unknown;
    openPicker: () => unknown;
    openFile: (file: File) => unknown;
    toggleRecent: () => void;
    isRecentOpen: () => boolean;
    subscribeRecentOpen: (listener: () => void) => () => void;
    download: () => unknown;
    undo: () => unknown;
    redo: () => unknown;
  };
  getHistory: () => HistoryAvailability;
  subscribe: (listener: (history: HistoryAvailability) => void) => () => unknown;
};

export const fileActionIds = ['new', 'open', 'undo', 'redo', 'save'] as const;
export type FileActionId = (typeof fileActionIds)[number];
