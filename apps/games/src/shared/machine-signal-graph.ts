import { LIMIT, PARTS, type Body, type Link } from './machine.ts';
import { isBroken } from './machine-fire-state.ts';

const states = new WeakMap<Body[], Set<string>>();
const histories = new WeakMap<Body[], Set<string>>();
const parents = new WeakMap<Body[], Map<string, Body[]>>();

export function signalState(items: Body[]) {
  const active = new Set<string>();
  const provenance = new Map<string, Body[]>();
  states.set(items, active);
  parents.set(items, provenance);
  const history = new Set<string>();
  histories.set(items, history);
  return { active, provenance, history };
}

export function signalPath(items: Body[], model: Body) {
  const provenance = parents.get(items);
  const path: Body[] = [];
  const seen = new Set<string>();
  function visit(body: Body) {
    if (seen.has(body.id) || seen.size >= LIMIT) return;
    seen.add(body.id);
    for (const source of provenance?.get(body.id) ?? []) visit(source);
    if (body !== model) path.push(body);
  }
  visit(model);
  return path;
}

export const activeSignals = (items: Body[]): string[] => [...(states.get(items) ?? [])];
export const wasSignalActive = (items: Body[], id: string) => !!histories.get(items)?.has(id);
export const hasSignal = (items: Body[], id: string) => !!states.get(items)?.has(id);

export function signalEdges(links: Link[]) {
  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, string[]>();
  for (const { from, to, type } of links) {
    if (type !== 'wire') continue;
    const outputs = outgoing.get(from) ?? [];
    outputs.push(to);
    outgoing.set(from, outputs);
    const inputs = incoming.get(to) ?? [];
    inputs.push(from);
    incoming.set(to, inputs);
  }
  return { outgoing, incoming };
}

/** Sets a `remoteSensor` source from physics. Wires read it on the next tick. */
export function setRemoteSignal(items: Body[], id: string, on: boolean) {
  const active = states.get(items);
  if (!active || on === active.has(id)) return;
  if (on) {
    active.add(id);
    histories.get(items)?.add(id);
  } else active.delete(id);
}

/** An actuator acts while its signal is HIGH; a charge that went off by fire has acted too (G01). */
export function isPowered(items: Body[], model: Body) {
  return PARTS[model.kind].signal !== 'actuator' || hasSignal(items, model.id) || isBroken(items, model.id);
}
