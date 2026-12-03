import { PARTS, type Body, type Kind, type Link } from './machine.ts';
import { hasSignal, signalPath } from './machine-signal-graph.ts';

const networks = new WeakMap<Body[], Map<string, string[]>>();

export function registerTransmissionGraph(items: Body[], links: Link[]) {
  const graph = new Map<string, string[]>();
  for (const { from, to } of links) {
    graph.set(from, [...(graph.get(from) ?? []), to]);
    graph.set(to, [...(graph.get(to) ?? []), from]);
  }
  networks.set(items, graph);
}

export function drivenThrough(items: Body[], id: string, requirement: Kind | readonly Kind[]) {
  const graph = networks.get(items);
  if (!graph) return false;
  const required = typeof requirement === 'string' ? [requirement] : requirement;
  const models = new Map(items.map((body) => [body.id, body]));
  const queue = [id];
  const seen = new Set(queue);
  for (let i = 0; i < queue.length; i++) {
    const body = models.get(queue[i]);
    if (body) {
      const spec = PARTS[body.kind];
      if (spec.drive !== undefined && (spec.signal !== 'actuator' || hasSignal(items, body.id))) {
        const path = [...signalPath(items, body).map((source) => source.kind), body.kind];
        let matched = 0;
        for (const kind of path) if (kind === required[matched]) matched++;
        if (matched === required.length) return true;
      }
    }
    for (const next of graph.get(queue[i]) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return false;
}
