import { isPart, type Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { adjustAllowed } from './machine-terrain-adjust.ts';

export function collectMissionIds(parts: Part[], ids: Set<string>, prefix: string): string | undefined {
  for (const part of parts) {
    if (!isPart(part) || ids.has(part.id) || !part.id.startsWith(prefix))
      return 'invalid or duplicate ' + prefix + ' ID';
    ids.add(part.id);
  }
  return undefined;
}

export function referenceAdjustmentIssue(level: Level, adjustments: readonly Part[]): string | undefined {
  const ids = new Set<string>();
  for (const part of adjustments) {
    if (!isPart(part) || !adjustAllowed(level, part)) return 'invalid reference adjustment';
    if (ids.has(part.id)) return 'duplicate reference adjustment';
    ids.add(part.id);
  }
  return undefined;
}
