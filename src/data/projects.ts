// Each project's text comes from its repo: docs/features.md and the README.
import data from './projects.json';

export type Kind = 'app' | 'tool' | 'client' | 'internal' | 'archive';

export interface Feature {
  name: string;
  text: string;
  /** The English name, which keys the feature's architecture line in every language. */
  key?: string;
}

export interface FeatureGroup {
  /** Shown above the group. A project with one group leaves it out. */
  title?: string;
  features: Feature[];
}

export interface Project {
  id: string;
  kind: Kind;
  /** The clone, and the folder in it, that holds docs/features.md and specs/. */
  repo?: string;
  /** The public GitHub repo of an open source project. */
  source?: string;
  /** OKLCH hue of the project's accent colour. */
  hue: number;
  code: string;
  name: string;
  tagline: string;
  lede: string;
  platforms: string[];
  stack: string[];
  links: { href: string; label: string }[];
  groups: FeatureGroup[];
}

/** The order of the filter chips and the groups. Their labels sit in src/i18n/. */
export const kinds: Kind[] = ['app', 'tool', 'client', 'internal', 'archive'];

export const projects: Project[] = data.map((project) => {
  if (!kinds.includes(project.kind as Kind)) throw new Error(`Invalid project kind: ${project.kind}`);
  return { ...project, kind: project.kind as Kind };
});

export const featureCount = (p: Project) => p.groups.reduce((n, g) => n + g.features.length, 0);
