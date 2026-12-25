import { partDistance } from '../../shared/machine-space.ts';
import { PARTS, type Link, type Part } from '../../shared/machine.ts';
import type { EditorState } from '../state.ts';
import { wireAppearance } from '../wire-highlight.ts';

/** A taut rope gives this much, in px, before it counts as too long. */
const STRETCH = 4;
export const chained = (part: Part) => PARTS[part.kind].chainLink !== undefined;
const winds = (part: Part) => !!PARTS[part.kind].winch;
type Style = { color: string; width: number; dash: number[] };

/** The look of one link in the 3D view, in the colours of the 2D one. A rope cut during a run has none. */
export function linkStyle(
  s: Pick<EditorState, 'phase' | 'selected' | 'signals'>,
  link: Link,
  a: Part,
  b: Part,
  pressure: number,
): Style | undefined {
  if (link.type === 'wire') {
    const { color, width } = wireAppearance(link, s.selected, s.signals);
    return { color, width, dash: [6, 3] };
  }
  if (link.type === 'hose') return { color: pressure > 0 ? '#45c9e3' : '#71899c', width: 3, dash: [] };
  if (link.type !== 'rope') return { color: '#b5d7e6', width: 2, dash: [] };
  // Too long to be real: a warning while editing, a cut rope during a run.
  if (winds(a) || winds(b) || partDistance(a, b) <= link.length + STRETCH)
    return chained(a) ? { color: '#5d6b7c', width: 4, dash: [] } : { color: '#e5c38e', width: 2, dash: [] };
  return s.phase === 'edit' ? { color: '#f08787', width: 2, dash: [5, 4] } : undefined;
}
