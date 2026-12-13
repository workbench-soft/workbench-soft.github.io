import { PARTS, type Kind } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { GOAL_PARTS } from '../shared/machine-goal-catalog.ts';
import { TOY_PARTS } from '../shared/machine-toy-catalog.ts';
import type { LibraryRow } from './library-model.ts';
import { libraryRowCopy } from './library-row-copy.ts';

const families = ['balls', 'planks', 'blocks', 'motors', 'linkages', 'electricity', 'air', 'targets', 'toys'] as const;

export type LibraryFamily = (typeof families)[number];

export function libraryFamily(kind: Kind): LibraryFamily {
  const part: PartSpec = PARTS[kind];
  if (Object.hasOwn(TOY_PARTS, kind)) return 'toys';
  if (Object.hasOwn(GOAL_PARTS, kind)) return 'targets';
  if (part.pneumatic || part.field || part.buoyancy) return 'air';
  if (part.signal) return 'electricity';
  if (part.sphere) return 'balls';
  if (
    kind === 'ropeAnchor' ||
    part.pivot ||
    part.transmission ||
    part.spring ||
    part.releaseLatch ||
    part.weldMount ||
    part.clutch ||
    part.rack ||
    part.slide ||
    part.winch ||
    part.hoistRatio !== undefined ||
    part.ropeSlack !== undefined
  )
    return 'linkages';
  if (part.motor !== undefined || part.drive !== undefined || part.belt !== undefined) return 'motors';
  if (part.category === 'Payload') return 'blocks';
  if (part.category === 'Structure') return 'planks';
  return 'linkages';
}

const familyByKind = new Map((Object.keys(PARTS) as Kind[]).map((kind) => [kind, libraryFamily(kind)]));

export function groupLibraryRows(rows: readonly LibraryRow[]) {
  const labels = libraryRowCopy().families;
  const groups = families.map((family) => ({ family, label: labels[family], rows: [] as LibraryRow[] }));
  const byFamily = new Map(groups.map((group) => [group.family, group.rows]));
  for (const row of rows) byFamily.get(familyByKind.get(row.kind)!)!.push(row);
  return groups.filter((group) => group.rows.length);
}
