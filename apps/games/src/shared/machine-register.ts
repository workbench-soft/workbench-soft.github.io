import type { Body } from './machine.ts';
import type { SignalNode } from './machine-signal-order.ts';

// A register separates combinational evaluation from input sampling.
export function tickRegisters(nodes: SignalNode<{ model: Body }>[], sampled = new Set<string>()) {
  const registers = nodes.filter((node) => node.kind === 'register');
  const inputsById = new Map(
    registers.filter(({ inputs }) => inputs.length === 1).map(({ entry, inputs }) => [entry.model.id, inputs]),
  );
  return {
    output: (id: string) => (sampled.has(id) ? inputsById.get(id) : undefined),
    sample(active: Set<string>, observe: (id: string, active: Set<string>) => void) {
      for (const { entry, inputs } of registers) {
        const id = entry.model.id;
        observe(id, active);
        if (inputs.length === 1 && active.has(inputs[0].id)) sampled.add(id);
        else sampled.delete(id);
      }
    },
  };
}
