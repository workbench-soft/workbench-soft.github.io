import { PARTS, type Blueprint, type Link, type Part } from './machine.ts';
import { hasSignalOutput, signalInputCapacity, SIGNAL_FAN_OUT } from './machine-ports.ts';
import { chooseWireRole } from './machine-wire-roles.ts';
import { wireBudget } from './machine-inventory.ts';

// Incoming edges of registers belong to the sampling phase, not the DAG.
export function closesCombinationalCycle(from: string, to: string, links: Link[], parts: readonly Part[]): boolean {
  const registers = new Set(parts.filter((part) => PARTS[part.kind].signal === 'register').map((part) => part.id));
  if (registers.has(to)) return false;
  const outgoing = new Map<string, string[]>();
  for (const link of links) {
    if (link.type !== 'wire' || registers.has(link.to)) continue;
    const targets = outgoing.get(link.from) ?? [];
    targets.push(link.to);
    outgoing.set(link.from, targets);
  }
  const seen = new Set<string>();
  const stack = [to];
  while (stack.length) {
    const current = stack.pop()!;
    if (current === from) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    stack.push(...(outgoing.get(current) ?? []));
  }
  return false;
}

export function circuitRunIssue(design: Blueprint, level: number): string | undefined {
  const wires = design.links.filter((link) => link.type === 'wire');
  if (wires.length > wireBudget(level)) return 'Remove excess signal wires before running.';
  const parts = new Map(design.parts.map((part) => [part.id, part]));
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();
  const pairs = new Set<string>();
  const admitted: Link[] = [];
  for (const wire of wires) {
    const { from, to, targetPort } = wire;
    const a = parts.get(from);
    const b = parts.get(to);
    const count = (incoming.get(to) ?? 0) + 1;
    const fanOut = (outgoing.get(from) ?? 0) + 1;
    if (fanOut > SIGNAL_FAN_OUT) return 'Signal output exceeds 16 wires. Split the circuit with relays.';
    outgoing.set(from, fanOut);
    const pair = from + ':' + to;
    if (!a || !b || from === to || !hasSignalOutput(a.kind) || count > signalInputCapacity(b.kind) || pairs.has(pair))
      return 'Repair invalid or duplicate signal inputs before running.';
    if (chooseWireRole(b, admitted, targetPort) !== targetPort)
      return 'Repair missing, invalid or occupied SET/RESET ports before running.';
    admitted.push(wire);
    incoming.set(to, count);
    pairs.add(pair);
  }
  const accepted: Link[] = [];
  for (const wire of wires) {
    if (closesCombinationalCycle(wire.from, wire.to, accepted, design.parts))
      return 'Feedback requires an explicit tick register. Remove the combinational cycle.';
    accepted.push(wire);
  }
}
