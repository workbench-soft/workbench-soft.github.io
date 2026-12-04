import { PARTS, type Blueprint } from './machine.ts';
import { resolveBlueprintPorts } from './machine-link-ports.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import {
  hoseBudget,
  ropeBudget,
  springBudget,
  transmissionBudget,
  weldBudget,
  wireBudget,
} from './machine-inventory.ts';
import { isTransmission } from './machine-transmission-rules.ts';
import { isHoistType } from './machine-hoist-rules.ts';

// Validate the copied graph as saved, retaining rest lengths and named ports.
// Unrelated invalid draft connections must not prevent copying a valid selection.
export function groupLinkIssue(next: Blueprint, copied: Blueprint, level: number): string | undefined {
  if (resolveBlueprintPorts(copied).unresolved.length) return 'The selection contains incompatible connections.';
  const byId = new Map(copied.parts.map((part) => [part.id, part]));
  const pairs = new Map<string, Blueprint['links'][number]>();
  for (const link of copied.links) {
    const key = [link.from, link.to].toSorted().join(':');
    const previous = pairs.get(key);
    if (previous) {
      const feedback = [link.from, link.to].some((id) => PARTS[byId.get(id)!.kind].signal === 'register');
      if (!feedback || link.type !== 'wire' || previous.type !== 'wire' || previous.from === link.from)
        return 'The selection contains duplicate connections.';
    }
    pairs.set(key, link);
  }
  const issue = mechanicalRunIssue(copied, level);
  if (issue) return issue;
  const links = next.links;
  if (links.filter((link) => link.type === 'wire').length > wireBudget(level))
    return 'Duplicating the selection exceeds the signal wire budget.';
  if (links.filter((link) => link.type === 'hose').length > hoseBudget(level))
    return 'Duplicating the selection exceeds the air hose budget.';
  if (links.filter((link) => !link.type).length > springBudget(level))
    return 'Duplicating the selection exceeds the spring budget.';
  if (links.filter((link) => link.type === 'weld').length > weldBudget(level))
    return 'Duplicating the selection exceeds the rigid joint budget.';
  if (links.filter(isTransmission).length > transmissionBudget(level))
    return 'Duplicating the selection exceeds the drive connection budget.';
  if (links.filter((link) => link.type === 'rope' || isHoistType(link.type)).length > ropeBudget(level))
    return 'Duplicating the selection exceeds the rope budget.';
}
