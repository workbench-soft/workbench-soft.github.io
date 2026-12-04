import type { Kind } from './machine.ts';
import { instanceParameters } from './machine-instance-parameters.ts';

export const MECHANISM_ACTION_VERSION = 1;
export const ROTATION_STEP = Math.PI / 12;

export function defaultOrientation(kind: Kind): number {
  return kind === 'ramp' ? 0.3 : 0;
}

// Capabilities are not permissions. The editor/server still enforce
// inventory, ownership, locked parts, phase and connection rules.
export function mechanismActions(kind: Kind) {
  return {
    edit: ['place', 'move', 'rotate', 'duplicate', 'delete', 'connect', 'disconnect'] as const,
    settings: instanceParameters(kind).map((parameter) => ({
      key: parameter.key,
      scope: parameter.kind === 'number' ? 'sandbox' : 'mission-and-sandbox',
    })),
    run: kind === 'manualSwitch' ? (['run-switch'] as const) : [],
  } as const;
}
