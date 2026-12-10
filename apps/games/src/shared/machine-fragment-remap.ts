import { groupFields, remapWholeGroups } from './machine-part-groups.ts';
import { WORLD, type Blueprint } from './machine.ts';
import { spaceFields } from './machine-space.ts';
import { decodeFragment, type ClipboardFragment } from './machine-fragment-format.ts';
import { isFragmentBlueprint, isFragmentId } from './machine-fragment-canonical.ts';

export function remapFragment(
  value: ClipboardFragment,
  dx: number,
  dy: number,
  makeId: () => string = () => crypto.randomUUID(),
): Blueprint | undefined {
  const fragment = decodeFragment(value);
  if (!fragment || !Number.isFinite(dx) || !Number.isFinite(dy) || Math.abs(dx) > 2 * WORLD || Math.abs(dy) > 2 * WORLD)
    return;
  const used = new Set([...fragment.design.parts, ...fragment.design.links].map(({ id }) => id));
  const ids = new Map<string, string>();
  const nextId = () => {
    const id = makeId();
    if (!isFragmentId(id) || used.has(id)) throw new Error('Invalid new fragment identity');
    used.add(id);
    return id;
  };
  try {
    const parts = fragment.design.parts.map((part) => {
      const id = nextId();
      ids.set(part.id, id);
      return { ...part, id, x: part.x + dx, y: part.y + dy };
    });
    const links = fragment.design.links.map((link) => ({
      ...link,
      id: nextId(),
      from: ids.get(link.from)!,
      to: ids.get(link.to)!,
    }));
    const groups = groupFields(remapWholeGroups(fragment.design.groups, ids));
    const design = { parts, links, ...groups, ...spaceFields(fragment.design.space) };
    return isFragmentBlueprint(design) ? design : undefined;
  } catch {
    return;
  }
}
