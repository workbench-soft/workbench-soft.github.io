export type ViewportState = {
  percent: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  wheelMode: 'pan' | 'zoom';
};

export type ViewportPort = {
  claimReact?: () => void;
  commands: {
    fit: () => void;
    zoomIn: () => void;
    zoomOut: () => void;
    actualSize: () => void;
    toggleWheelMode: () => void;
  };
  getState: () => ViewportState;
  subscribe: (listener: (state: ViewportState) => void) => () => unknown;
};
