import type { Body } from './machine.ts';
import type { SignalNode } from './machine-signal-order.ts';

// A register separates combinational evaluation from input sampling.
export function tickRegisters(nodes: SignalNode[]) {
  const registers = nodes.filter((node) => node.kind === 'register');
  const outputs = new Map<string, Body[]>();
  return {
    output: (id: string) => outputs.get(id),
    sample(active: Set<string>, observe: (id: string, active: Set<string>) => void) {
      for (const { entry, inputs } of registers) {
        const id = entry.model.id;
        observe(id, active);
        if (inputs.length === 1 && active.has(inputs[0].id)) outputs.set(id, inputs);
        else outputs.delete(id);
      }
    },
  };
}
