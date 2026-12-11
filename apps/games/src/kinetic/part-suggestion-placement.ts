import { isPart, PARTS, type Kind, type Part } from '../shared/machine.ts';
import { collisionOverlap } from '../shared/machine-collision-overlap.ts';
import { defaultOrientation } from '../shared/machine-mechanism-actions.ts';
import type { EditorState } from './state.ts';
import { placementSnap } from './placement-snap.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { suggestedLinkMatches, type SuggestionChannel } from './part-suggestion-rules.ts';

const beside = [0, Math.PI, -Math.PI / 2, Math.PI / 2, -Math.PI / 4, (-3 * Math.PI) / 4];
const above = [-Math.PI / 2, -Math.PI / 2 + 0.25, -Math.PI / 2 - 0.25];

export function suggestedPartPoint(s: EditorState, source: Part, kind: Kind, channel: SuggestionChannel) {
  const first = PARTS[source.kind];
  const next = PARTS[kind];
  const touch = (first.w + next.w) / 2;
  const distance =
    channel === 'contact'
      ? (first.w + next.h) / 2 + 10
      : channel === 'gear'
        ? touch
        : (Math.hypot(first.w, first.h) + Math.hypot(next.w, next.h)) / 2 + 24;
  const usedIds = new Set(s.design.parts.map(({ id }) => id));
  let index = 0;
  while (usedIds.has('suggested-part-' + index)) index++;
  const id = 'suggested-part-' + index;

  for (const direction of channel === 'contact' ? above : beside) {
    const point = { x: source.x + distance * Math.cos(direction), y: source.y + distance * Math.sin(direction) };
    const raw: Part = { id, kind, ...point, a: defaultOrientation(kind) };
    if (!isPart(raw)) continue;
    const { x, y } = placementSnap(s, raw);
    const part = { ...raw, x, y };
    if (!isPart(part) || s.design.parts.some((item) => collisionOverlap(part, item))) continue;
    if (channel === 'contact') {
      if (Math.abs(x - source.x) < touch - 5 && y < source.y && Math.hypot(x - raw.x, y - raw.y) <= 30) return point;
    } else {
      const design = { ...s.design, parts: [...s.design.parts, part] };
      const link = portCandidate(design, s.level, source.id, id)?.link;
      if (link && suggestedLinkMatches(channel, link.type)) return point;
    }
  }
}
