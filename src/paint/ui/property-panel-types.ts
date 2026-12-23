import type { ReactNode } from 'react';
import type { PropertyActionId } from './property-actions-types';

export type { PropertyPresentationPort, PropertyPresentationState } from '../engine/property-presentation-types';

export type PropertyPanelControls = {
  hidden: Record<string, boolean>;
  smartProgress: string;
  tool: (id: string) => ReactNode;
  advanced: (id: string) => ReactNode;
  action: (id: PropertyActionId) => ReactNode;
};
