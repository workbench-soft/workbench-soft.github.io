import { pathOf, type Lang } from '../../i18n/locales';
import contents from './vendor/public-design-docs.json?raw';
import manifest from './vendor/public-design-docs.manifest.json?raw';
import { verifySnapshot } from './verify';

export type Group = 'components' | 'patterns' | 'tokens';
export type Status = 'planned' | 'implemented' | 'verified';

export interface Component {
  id: string;
  kind: 'component' | 'pattern';
  name: string;
  description: string;
  purpose: string;
  lifecycle: string;
  states: string[];
  sections: { title: string; items: { title: string; body: string }[] }[];
  variants: {
    id: string;
    purpose: string;
    tokenRoles: string[];
    platforms: { platform: string; status: Status }[];
  }[];
  links: { id: string; relation: string }[];
  react: {
    importPaths: string[];
    exports: { name: string; signatures: string[] }[];
    examples: string[];
  }[];
}

export interface Token {
  id: string;
  layer: string;
  type: string;
  value: string | number;
  alias: string | null;
  rationale: string;
}

export const catalog: {
  sourceRevision: string;
  reactPackage: { name: string; version: string };
  components: Component[];
  tokens: Token[];
} = verifySnapshot(contents, manifest);

export const groups = {
  components: catalog.components.filter(({ kind }) => kind === 'component'),
  patterns: catalog.components.filter(({ kind }) => kind === 'pattern'),
  tokens: catalog.tokens,
};
export const groupNames: Group[] = ['components', 'patterns', 'tokens'];
const paths = new Map<string, string>();
for (const group of groupNames) {
  for (const { id } of groups[group]) {
    if (!/^[a-z0-9][a-zA-Z0-9.-]*$/.test(id) || id.includes('..') || id.endsWith('.') || paths.has(id)) {
      throw new Error('Invalid or duplicate design catalog ID');
    }
    paths.set(id, `${group}/${id}`);
  }
}
export const catalogHref = (lang: Lang, route?: string) =>
  `${pathOf(lang)}docs/design-system/catalog/${route ? `${route}/` : ''}`;

export function entryHref(lang: Lang, id: string) {
  const route = paths.get(id);
  if (!route) throw new Error(`Unknown design catalog ID: ${id}`);
  return catalogHref(lang, route);
}

export const catalogPaths = [
  { route: undefined, group: null, entry: null },
  ...groupNames.flatMap((group) => [
    { route: group, group, entry: null },
    ...groups[group].map((entry) => ({ route: paths.get(entry.id), group, entry })),
  ]),
];
export type CatalogPage = (typeof catalogPaths)[number];

export function tokenValue({ value, type }: Token) {
  if (type === 'dimension') return `${value} px`;
  if (type === 'duration') return `${value} ms`;
  return String(value);
}
