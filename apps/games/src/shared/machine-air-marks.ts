import { PARTS, type Body } from './machine.ts';
import { hasState } from './machine-part-state.ts';

/**
 * IDs of the bellows puffing this tick, in ID order. Run frames carry them
 * as `air`, so every view can draw the jet without its own physics.
 */
export function blowingParts(items: Body[]): string[] {
  return items
    .filter((part) => PARTS[part.kind].air?.mode === 'bellows' && hasState(items, part.id, 'on'))
    .map((part) => part.id)
    .toSorted();
}
