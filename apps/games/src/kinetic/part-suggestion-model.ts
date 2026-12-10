import type { Kind } from '../shared/machine.ts';
import { inventorySnapshot } from '../shared/machine-inventory.ts';
import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { placementEditReason } from './placement-readiness.ts';
import { portUnavailable } from './port-authoring-availability.ts';
import { selectionCount } from './selection-state.ts';
import { canSuggestWhilePlacing } from './part-suggestion-state.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { suggestedPartPoint } from './part-suggestion-placement.ts';
import { suggestedLinkMatches, suggestionRecipes, type SuggestionChannel } from './part-suggestion-rules.ts';

type Option =
  | { kind: Kind; action: 'add'; point: { x: number; y: number } }
  | { kind: Kind; action: 'connect'; target: string };
export type PartSuggestions = { source: string; kind: Kind; channel: SuggestionChannel; options: Option[] };

export function partSuggestions(s: EditorState, status?: SaveStatus): PartSuggestions | undefined {
  if (
    s.tool !== 'select' ||
    s.firstLink ||
    s.drag ||
    selectionCount(s) !== 1 ||
    (s.placement && !canSuggestWhilePlacing(s)) ||
    placementEditReason(s, status)
  )
    return;

  const source = s.design.parts.find(({ id }) => id === s.selected);
  if (!source) return;
  const stock = inventorySnapshot(s.design.parts, s.level);
  let additions: PartSuggestions | undefined;
  let contact: PartSuggestions | undefined;
  for (const { channel, kinds } of suggestionRecipes(source.kind)) {
    const options: Option[] = [];
    if (channel !== 'contact') {
      if (portUnavailable(s, status)) continue;
      for (const other of s.design.parts) {
        const candidate = portCandidate(s.design, s.level, source.id, other.id)?.link;
        if (candidate && suggestedLinkMatches(channel, candidate.type)) {
          return {
            source: source.id,
            kind: source.kind,
            channel,
            options: [{ kind: other.kind, action: 'connect', target: other.id }],
          };
        }
      }
    }

    if (additions) continue;
    const linked = s.design.links.some(
      (link) => (link.from === source.id || link.to === source.id) && suggestedLinkMatches(channel, link.type),
    );
    if (linked) continue;
    for (const kind of kinds) {
      if (!stock(kind) || options.length >= 2) continue;
      const point = suggestedPartPoint(s, source, kind, channel);
      if (point) options.push({ kind, action: 'add', point });
    }
    const model = { source: source.id, kind: source.kind, channel, options };
    if (options.length) additions = model;
    if (channel === 'contact') contact = model;
  }
  return additions ?? contact;
}
