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

// The installed constraints form a forest. Parent pointers from the receiver
// reconstruct the unique source-to-receiver path without unrelated branches.
function intermediateRotors(
  sourceId: string,
  parents: ReadonlyMap<string, string>,
  models: ReadonlyMap<string, Body>,
): Body[] {
  const path: Body[] = [];
  for (let next = parents.get(sourceId); next !== undefined && parents.has(next); next = parents.get(next)) {
    const body = models.get(next);
    if (body) path.push(body);
  }
  return path;
}

function drivePathMatches(items: Body[], id: string, matches: (path: Body[], rotors: Body[]) => boolean) {
  const graph = networks.get(items);
  if (!graph) return false;
  const models = new Map(items.map((body) => [body.id, body]));
  const queue = [id];
  const seen = new Set(queue);
  const parents = new Map<string, string>();
  for (let i = 0; i < queue.length; i++) {
    const body = models.get(queue[i]);
    if (body) {
      const spec = PARTS[body.kind];
      const drivesBelt = body.kind === 'wheel' && graph.has(body.id);
      if ((spec.drive !== undefined || drivesBelt) && (spec.signal !== 'actuator' || hasSignal(items, body.id))) {
        if (matches([...signalPath(items, body), body], intermediateRotors(body.id, parents, models))) return true;
      }
    }
    for (const next of graph.get(queue[i]) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      parents.set(next, queue[i]);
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
  return drivePathMatches(items, id, (path, rotors) => {
    const ids = [...path, ...rotors].map((source) => source.id);
    return orderedRoute(ids, required);
  });
}
