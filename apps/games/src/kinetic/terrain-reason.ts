import type { Kind } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { PLACEMENT_CODES, type PlacementCode } from '../shared/machine-terrain-placement.ts';
import { resolveTerrain } from '../shared/machine-terrain-resolve.ts';
import { SOCKET_EMPTY, UNUSED_PREFIX } from '../shared/machine-terrain-run.ts';
import { GATE_PREFIX, HAZARD_NOTICE } from '../shared/machine-terrain-failure-code.ts';
import { fill } from './i18n/define.ts';
import { countText } from './i18n/count-text.ts';
import { partName } from './part-name.ts';
import { terrainCopy } from './terrain-copy.ts';
import { runEndCopy } from './run-end-copy.ts';
import { knownRunIssue } from './run-issue-copy.ts';

const KEYS = {
  'terrain-wall': 'wall',
  'terrain-no-build': 'noBuild',
  'terrain-build-only': 'buildOnly',
  'terrain-socket-only': 'socketOnly',
  'terrain-socket-kind': 'socketKind',
  'terrain-socket-taken': 'socketTaken',
  'terrain-adjust-range': 'adjustRange',
} as const satisfies Record<PlacementCode, string>;

export function isPlacementCode(value: unknown): value is PlacementCode {
  return (PLACEMENT_CODES as readonly unknown[]).includes(value);
}

// Kinds the level's niches take, named in the person's language.
export function socketKinds(levelIndex: number, locale?: string, kinds?: readonly Kind[]): string {
  const level = getLevel(levelIndex);
  const all = kinds ?? (level ? resolveTerrain(level).sockets.flatMap((s) => s.accepts) : []);
  return [...new Set(all)].map((kind) => partName(kind, locale)).join(', ');
}

export function placementText(code: PlacementCode, levelIndex: number, kinds?: readonly Kind[], locale?: string) {
  const copy = terrainCopy(locale);
  return fill(copy[KEYS[code]], { kinds: socketKinds(levelIndex, locale, kinds) });
}

// Run issues and notices arrive as stable codes or known English; other text passes through.
export function localRunIssue(issue: string | undefined, levelIndex: number, locale?: string) {
  if (!issue) return issue;
  if (issue === 'run-settled') return runEndCopy(locale).settled;
  if (issue === 'run-fallen') return runEndCopy(locale).fallen;
  const copy = terrainCopy(locale);
  if (issue.startsWith(UNUSED_PREFIX))
    return countText(copy.lang, copy.unused, Number(issue.slice(UNUSED_PREFIX.length)));
  if (issue === SOCKET_EMPTY) return copy.socketEmpty;
  if (issue === HAZARD_NOTICE) return copy.hazard;
  if (issue.startsWith(GATE_PREFIX)) return fill(copy.gateOrder, { gate: issue.slice(GATE_PREFIX.length) });
  if (isPlacementCode(issue)) return placementText(issue, levelIndex, undefined, locale);
  return knownRunIssue(issue, locale) ?? issue;
}
