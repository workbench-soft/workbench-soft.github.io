import type { DeliveryCheck } from '../shared/machine-delivery-checks.ts';
import type { EditorState } from './state.ts';

const current = new WeakMap<EditorState, readonly DeliveryCheck[]>();

export function rememberDeliveryChecks(state: EditorState, checks: readonly DeliveryCheck[] = []) {
  current.set(state, checks);
}

export function currentDeliveryChecks(state: EditorState): readonly DeliveryCheck[] {
  return current.get(state) ?? [];
}
