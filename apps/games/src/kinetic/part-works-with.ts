import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { CURATED_CAMPAIGN } from '../shared/machine-curated-campaign.ts';
import { GENRE_PAIRS } from '../shared/machine-genre-pairs.ts';
import { defaultOrientation } from '../shared/machine-mechanism-actions.ts';

const SHOWN = 5;
let pairs: Map<Kind, Map<Kind, number>> | undefined;

function count(into: Map<Kind, Map<Kind, number>>, a: Kind, b: Kind, weight: number) {
  if (a === b) return;
  const row = into.get(a) ?? new Map<Kind, number>();
  row.set(b, (row.get(b) ?? 0) + weight);
  into.set(a, row);
}

// Built once, on the first card a person opens: campaign missions say which parts meet in practice.
function table() {
  if (pairs) return pairs;
  pairs = new Map();
  for (const mission of CURATED_CAMPAIGN) {
    const level = getLevel(mission.id);
    if (!level) continue;
    const kinds = new Set<Kind>([
      ...level.parts.map((part) => part.kind),
      ...(Object.keys(level.inventory ?? {}) as Kind[]),
    ]);
    for (const a of kinds) for (const b of kinds) count(pairs, a, b, 1);
  }
  for (const [a, list] of Object.entries(GENRE_PAIRS) as [Kind, readonly Kind[]][])
    for (const b of list) {
      count(pairs, a, b, 1000);
      count(pairs, b, a, 1000);
    }
  return pairs;
}

/** Up to five kinds that work with `kind`, strongest pairing first. */
export function worksWith(kind: Kind): Kind[] {
  const row = table().get(kind);
  if (!row) return [];
  return [...row]
    .filter(([other]) => Object.hasOwn(PARTS, other))
    .toSorted(([a, x], [b, y]) => y - x || (a < b ? -1 : 1))
    .slice(0, SHOWN)
    .map(([other]) => other);
}

/** A small scene that shows the part in use: a ball meets a fixed part, a loose part lands on a beam. */
export function exampleScene(kind: Kind): Part[] {
  const spec = PARTS[kind];
  const part: Part = { id: 'example', kind, x: 0, y: 0, a: defaultOrientation(kind) };
  if (spec.fixed) return [part, { id: 'example-ball', kind: 'ball', x: -spec.w / 4, y: -spec.h / 2 - 80, a: 0 }];
  return [
    { ...part, y: -90 },
    { id: 'example-floor', kind: 'beam', x: 0, y: spec.h / 2 + 20, a: 0 },
  ];
}
