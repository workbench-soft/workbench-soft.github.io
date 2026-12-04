import type { Body } from './machine.ts';
import type { SignalNode } from './machine-signal-order.ts';

// RESET wins on simultaneous high; disconnected inputs fail closed.
// Store the SET source, not the inactive reset input, as provenance.
export function setResetEvaluator() {
  const latched = new Map<string, Body>();
  return (node: SignalNode, active: Set<string>): Body[] | undefined => {
    const id = node.entry.model.id;
    const { set, reset } = node.namedInputs ?? {};
    if (!set || !reset || active.has(reset.id)) latched.delete(id);
    else if (active.has(set.id)) latched.set(id, set);
    const source = latched.get(id);
    return source ? [source] : undefined;
  };
}
