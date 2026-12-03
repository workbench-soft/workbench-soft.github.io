import { PARTS, type Body, type Kind, type Link } from './machine.ts';
import { orderedRoute, validRouteIds } from './machine-route-identity.ts';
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

function drivePathMatches(items: Body[], id: string, matches: (path: Body[]) => boolean) {
  const graph = networks.get(items);
  if (!graph) return false;
  const models = new Map(items.map((body) => [body.id, body]));
  const queue = [id];
  const seen = new Set(queue);
  for (let i = 0; i < queue.length; i++) {
    const body = models.get(queue[i]);
    if (body) {
      const spec = PARTS[body.kind];
      if (spec.drive !== undefined && (spec.signal !== 'actuator' || hasSignal(items, body.id))) {
        if (matches([...signalPath(items, body), body])) return true;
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

export function drivenThrough(items: Body[], id: string, requirement: Kind | readonly Kind[]) {
  const required = typeof requirement === 'string' ? [requirement] : requirement;
  return drivePathMatches(items, id, (path) => {
    const kinds = path.map((source) => source.kind);
    return orderedRoute(kinds, required);
  });
}

export function drivenThroughIds(items: Body[], id: string, required: unknown): boolean {
  if (!validRouteIds(required)) return false;
  return drivePathMatches(items, id, (path) => {
    const ids = path.map((source) => source.id);
    return orderedRoute(ids, required);
  });
}
