import links from './technology-links.json';

export const technologyLinks = new Map(
  Object.entries(links).flatMap(([id, packages]) => packages.map((name) => [name, id] as const)),
);

export function technologyHref(name: string): string | undefined {
  const id = technologyLinks.get(name);
  return id ? `#technology-${id}` : undefined;
}
