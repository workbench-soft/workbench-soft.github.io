export type PropertyButtonState = {
  label: string;
  title?: string;
  disabled: boolean;
  hidden: boolean;
  pressed?: boolean;
};

export type PropertyActionsState = Record<string, PropertyButtonState>;

export type PropertyActionsPort = {
  claimReact?: () => void;
  commands: Record<string, () => void>;
  getState: () => PropertyActionsState;
  subscribe: (listener: (id: string, state: PropertyButtonState) => void) => () => unknown;
};
