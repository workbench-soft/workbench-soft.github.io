import type { ReactNode } from 'react';

export type { PropertyPresentationPort, PropertyPresentationState } from '../engine/property-presentation-types';

export type PropertyPanelControls = {
  hidden: Record<string, boolean>;
  smartProgress: string;
  tool: (id: string) => ReactNode;
  advanced: (id: string) => ReactNode;
  action: (id: string) => ReactNode;
};
