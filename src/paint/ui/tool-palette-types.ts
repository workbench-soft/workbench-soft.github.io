export type ToolPaletteState = { active: string; sampling: boolean };

export type ToolPalettePort = {
  commands: {
    activate: (id: string, focusCanvas: boolean) => void;
    upscale: () => void;
  };
  getState: () => ToolPaletteState;
  subscribe: (listener: (state: ToolPaletteState) => void) => () => unknown;
};
