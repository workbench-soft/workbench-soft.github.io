import { PARTS, type Kind } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { GOAL_PARTS } from '../shared/machine-goal-catalog.ts';
import { TOY_PARTS } from '../shared/machine-toy-catalog.ts';
import type { LibraryRow } from './library-model.ts';

const families = [
  'Balls',
  'Planks & tracks',
  'Blocks & weights',
  'Motors & drives',
  'Mechanical linkages',
  'Electricity',
  'Air & magnets',
  'Targets & containers',
  'Toys',
] as const;

export type LibraryFamily = (typeof families)[number];

export function libraryFamily(kind: Kind): LibraryFamily {
  const part: PartSpec = PARTS[kind];
  if (Object.hasOwn(TOY_PARTS, kind)) return 'Toys';
  if (Object.hasOwn(GOAL_PARTS, kind)) return 'Targets & containers';
  if (part.pneumatic || part.field || part.buoyancy) return 'Air & magnets';
  if (part.signal) return 'Electricity';
  if (part.sphere) return 'Balls';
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
    return 'Mechanical linkages';
  if (part.motor !== undefined || part.drive !== undefined || part.belt !== undefined) return 'Motors & drives';
  if (part.category === 'Payload') return 'Blocks & weights';
  return part.category === 'Structure' ? 'Planks & tracks' : 'Mechanical linkages';
}

const familyByKind = new Map((Object.keys(PARTS) as Kind[]).map((kind) => [kind, libraryFamily(kind)]));

export function groupLibraryRows(rows: readonly LibraryRow[]) {
  const groups = families.map((family) => ({ family, rows: [] as LibraryRow[] }));
  const byFamily = new Map(groups.map((group) => [group.family, group.rows]));
  for (const row of rows) byFamily.get(familyByKind.get(row.kind)!)!.push(row);
  return groups.filter((group) => group.rows.length);
}
