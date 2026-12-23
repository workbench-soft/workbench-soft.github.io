import type { initialPropertyButtons } from '../engine/property-button-schema';

export type PropertyActionId = keyof ReturnType<typeof initialPropertyButtons>;

export type PropertyButtonState = {
  label: string;
  title?: string;
  disabled: boolean;
  hidden: boolean;
  pressed?: boolean;
};

export type PropertyActionsState = Record<PropertyActionId, PropertyButtonState>;

export type PropertyActionsPort = {
  claimReact?: () => void;
  commands: Record<PropertyActionId, () => unknown>;
  getState: () => PropertyActionsState;
  subscribe: (listener: (id: PropertyActionId, state: PropertyButtonState) => void) => () => unknown;
};
