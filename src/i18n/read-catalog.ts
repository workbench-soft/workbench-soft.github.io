import type { Catalog, ProjectText } from './types';

type ProjectInput = Omit<ProjectText, 'groups'> & {
  groups: { title?: string; features: string[][] }[];
};
type CatalogInput = Omit<Catalog, 'projects'> & { projects: Record<string, ProjectInput> };

function feature(parts: string[]): [string, string] {
  if (parts.length !== 2) throw new Error('Invalid translated feature pair');
  return [parts[0], parts[1]];
}

export function readCatalog(data: CatalogInput): Catalog {
  return {
    ...data,
    projects: Object.fromEntries(
      Object.entries(data.projects).map(([id, project]) => [
        id,
        { ...project, groups: project.groups.map((group) => ({ ...group, features: group.features.map(feature) })) },
      ]),
    ),
  };
}
