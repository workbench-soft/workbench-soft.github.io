import { copyPartGroup, groupFields } from './machine-part-groups.ts';
import type { Blueprint } from './machine.ts';
import { copyPart } from './machine-part-settings.ts';
import { spaceFields } from './machine-space.ts';
import { copyLink } from './machine-wire-roles.ts';
import { isFragmentBlueprint } from './machine-fragment-canonical.ts';

export const CLIPBOARD_FRAGMENT_BYTES = 128 * 1024;
export type ClipboardFragment = {
  format: 'kinetic-fragment';
  schemaVersion: 1;
  catalogVersion: 1;
  design: Blueprint;
};

export function decodeFragment(value: unknown): ClipboardFragment | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const fragment = value as Partial<ClipboardFragment>;
  if (
    fragment.format !== 'kinetic-fragment' ||
    fragment.schemaVersion !== 1 ||
    fragment.catalogVersion !== 1 ||
    !isFragmentBlueprint(fragment.design)
  )
    return;
  return {
    format: 'kinetic-fragment',
    schemaVersion: 1,
    catalogVersion: 1,
    design: {
      parts: fragment.design.parts.map(copyPart),
      links: fragment.design.links.map(copyLink),
      ...groupFields(fragment.design.groups?.map(copyPartGroup)),
      ...spaceFields(fragment.design.space),
    },
  };
}

function withinLimit(raw: string) {
  return raw.length <= CLIPBOARD_FRAGMENT_BYTES && new TextEncoder().encode(raw).length <= CLIPBOARD_FRAGMENT_BYTES;
}

export function parseFragment(raw: string): ClipboardFragment | undefined {
  if (typeof raw !== 'string' || !withinLimit(raw)) return;
  try {
    return decodeFragment(JSON.parse(raw));
  } catch {
    return;
  }
}

export function serializeFragment(value: ClipboardFragment): string | undefined {
  const fragment = decodeFragment(value);
  if (!fragment) return;
  const raw = JSON.stringify(fragment);
  return withinLimit(raw) ? raw : undefined;
}
