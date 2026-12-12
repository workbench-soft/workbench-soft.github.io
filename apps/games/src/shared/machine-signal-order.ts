import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { signalEdges } from './machine-signal-graph.ts';

type SignalEntry = { model: Body };
export type SignalNode<E extends SignalEntry = Entry> = {
  entry: E;
  inputs: Body[];
  namedInputs?: Partial<Record<'set' | 'reset', Body>>;
  kind: NonNullable<(typeof PARTS)[keyof typeof PARTS]['signal']>;
};

export function orderedSignalNodes<E extends SignalEntry>(entries: E[], links: Link[]): SignalNode<E>[] {
  const byId = new Map(entries.filter(({ model }) => PARTS[model.kind].signal).map((entry) => [entry.model.id, entry]));
  const valid = links.filter(({ from, to, type }) => type === 'wire' && byId.has(from) && byId.has(to));
  const { incoming } = signalEdges(valid);
  const { outgoing, incoming: dependencies } = signalEdges(
    valid.filter(({ to }) => PARTS[byId.get(to)!.model.kind].signal !== 'register'),
  );
  const indegree = new Map([...byId.keys()].map((id) => [id, dependencies.get(id)?.length ?? 0]));
  const queue = [...byId.keys()].filter((id) => !indegree.get(id));
  const nodes: SignalNode<E>[] = [];
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    const entry = byId.get(id)!;
    const kind = PARTS[entry.model.kind].signal!;
    if (kind !== 'sensor') {
      const inputs = (incoming.get(id) ?? []).map((from) => byId.get(from)!.model);
      const namedInputs =
        kind === 'setReset'
          ? Object.fromEntries(
              valid
                .filter((link) => link.to === id && link.targetPort)
                .map((link) => [link.targetPort, byId.get(link.from)!.model]),
            )
          : undefined;
      nodes.push({ entry, kind, inputs, namedInputs });
    }
    for (const to of outgoing.get(id) ?? []) {
      const count = (indegree.get(to) ?? 0) - 1;
      indegree.set(to, count);
      if (count === 0) queue.push(to);
    }
  }
  return nodes;
}

export function activeInputs(node: SignalNode<SignalEntry>, active: Set<string>): Body[] | undefined {
  const { kind, inputs } = node;
  if (kind === 'manual') return inputs.length === 0 && node.entry.model.switchOn ? [] : undefined;
  if (kind === 'not') return inputs.length === 1 && !active.has(inputs[0].id) ? inputs : undefined;
  if (kind === 'and') return inputs.length === 2 && inputs.every((input) => active.has(input.id)) ? inputs : undefined;
  if (kind === 'xor' || kind === 'nand' || kind === 'nor') {
    if (inputs.length !== 2) return undefined;
    const count = inputs.filter((input) => active.has(input.id)).length;
    const on = kind === 'xor' ? count === 1 : kind === 'nand' ? count < 2 : count === 0;
    // Both connected inputs establish the output, including low inputs.
    return on ? inputs : undefined;
  }
  const source = inputs.find((input) => active.has(input.id));
  return source ? [source] : undefined;
}
