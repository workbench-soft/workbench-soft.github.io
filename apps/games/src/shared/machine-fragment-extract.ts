import { groupFields } from './machine-part-groups.ts';
import { LIMIT, type Blueprint } from './machine.ts';
import { locked } from './machine-levels.ts';
import { spaceFields } from './machine-space.ts';
import { decodeFragment, type ClipboardFragment } from './machine-fragment-format.ts';

export type ExtractedFragment = { fragment: ClipboardFragment; externalLinks: number };

export function extractFragment(design: Blueprint, ids: readonly string[]): ExtractedFragment | undefined {
  if (!ids.length || ids.length > LIMIT) return;
  const selected = new Set(ids);
  if (selected.size !== ids.length) return;
  const parts = design.parts.filter((part) => selected.has(part.id));
  if (parts.length !== ids.length || parts.some((part) => locked(part.id))) return;
  const links = design.links.filter((link) => selected.has(link.from) && selected.has(link.to));
  const fragment = decodeFragment({
    format: 'kinetic-fragment',
    schemaVersion: 1,
    catalogVersion: 1,
    design: {
      parts,
      links,
      ...groupFields(design.groups?.filter(({ members }) => members.every((id) => selected.has(id)))),
      ...spaceFields(design.space),
    },
  });
  const externalLinks = design.links.filter((link) => selected.has(link.from) !== selected.has(link.to)).length;
  return fragment ? { fragment, externalLinks } : undefined;
}
