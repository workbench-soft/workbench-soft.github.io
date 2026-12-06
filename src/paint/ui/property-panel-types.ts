import type { ReactNode } from 'react';

export type PropertyPresentationState = {
  tool: string;
  name: string;
  guide: string;
  hidden: Record<string, boolean>;
  cloneMessage: string;
  hints: [string, string, string][];
  modifiers: Record<string, boolean>;
  smartProgress: string;
};

export type PropertyPresentationPort = {
  getSnapshot: () => PropertyPresentationState;
  subscribe: (listener: () => void) => () => void;
};

export type PropertyPanelControls = {
  hidden: Record<string, boolean>;
  smartProgress: string;
  tool: (id: string) => ReactNode;
  advanced: (id: string) => ReactNode;
  action: (id: string) => ReactNode;
};
