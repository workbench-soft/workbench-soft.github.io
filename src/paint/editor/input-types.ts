import type { routePointerMovement } from '../engine/pointer-movement.js';
import type { completeGesture } from '../engine/gesture-completion.js';
export type MoveInput = Parameters<typeof routePointerMovement>[1];
export type FinishInput = Parameters<typeof completeGesture>[0] & Partial<Pick<PointerEvent, 'ctrlKey' | 'metaKey'>>;
export type ModifierInput = Pick<KeyboardEvent, 'shiftKey' | 'ctrlKey' | 'metaKey' | 'altKey'> & {
  getModifierState?: (key: string) => boolean;
};

export function hasPosition(event: FinishInput): event is FinishInput & MoveInput {
  return (
    typeof event.clientX === 'number' &&
    typeof event.clientY === 'number' &&
    typeof event.shiftKey === 'boolean' &&
    typeof event.ctrlKey === 'boolean' &&
    typeof event.metaKey === 'boolean'
  );
}
