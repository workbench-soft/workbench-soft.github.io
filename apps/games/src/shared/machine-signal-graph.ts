import { LIMIT, type Body, type Link } from './machine.ts';

const states = new WeakMap<Body[], Set<string>>();
const parents = new WeakMap<Body[], Map<string, Body[]>>();

export function signalState(items: Body[]) {
  const active = new Set<string>();
  const provenance = new Map<string, Body[]>();
  states.set(items, active);
  parents.set(items, provenance);
  return { active, provenance };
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
