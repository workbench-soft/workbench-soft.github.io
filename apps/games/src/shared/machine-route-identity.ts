import type { Body, Kind, Part } from './machine.ts';

export const ROUTE_IDENTITY_VERSION = 1;
const ROUTE_LIMIT = 256;
const histories = new WeakMap<Body[], Map<string, string[]>>();

export function validRouteIds(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 32 &&
    Array.from(value).every((id) => typeof id === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(id))
  );
}

export function orderedRoute<T>(actual: readonly T[], required: readonly T[]): boolean {
  let next = 0;
  for (const item of actual) if (item === required[next]) next++;
  return next === required.length;
}

export function recordRouteIds(items: Body[], targetId: string, sources: readonly Body[]) {
  let routes = histories.get(items);
  if (!routes) {
    routes = new Map();
    histories.set(items, routes);
  }
  const route = routes.get(targetId) ?? [];
  for (const source of sources) {
    if (route.at(-1) !== source.id && route.length < ROUTE_LIMIT) route.push(source.id);
  }
  routes.set(targetId, route);
}

export function contactedRouteIds(items: Body[], targetId: string, required: unknown): boolean {
  if (!validRouteIds(required)) return false;
  return orderedRoute(histories.get(items)?.get(targetId) ?? [], required);
}

/** Count distinct player components, not repeated touches of one component. */
export function distinctRouteContacts(items: Part[], targetId: string, kind: Kind): number {
  const route = new Set(histories.get(items as Body[])?.get(targetId) ?? []);
  return items.filter((part) => part.kind === kind && !part.id.startsWith('challenge-') && route.has(part.id)).length;
}
