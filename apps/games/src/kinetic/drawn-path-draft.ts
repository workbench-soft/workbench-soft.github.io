import { DEFAULT_PATH, type DrawnPath } from '../shared/machine-drawn-path.ts';
import { PARTS } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { sub, type V3 } from '../shared/machine-tunnel-frame.ts';
import { drawnPathCopy } from './drawn-path-copy.ts';
import { fill } from './i18n/define.ts';
import { placementDraft } from './placement-draft.ts';
import type { EditorState } from './state.ts';

type Placing = Pick<EditorState, 'placement'>;
/** World points of the chute being drawn; `aim` is where the pointer would add the next one. */
type Drawing = { generation: number; points: V3[]; aim?: V3; path: DrawnPath };
const drawings = new WeakMap<Placing, Drawing>();

export const drawsPath = (s: Placing) => !!s.placement && !!(PARTS[s.placement] as PartSpec).drawn;

const pathOf = (points: readonly V3[]): DrawnPath =>
  points.length < 2 ? DEFAULT_PATH : points.map((point) => [...sub(point, points[0])]);

/** The current drawing. Choosing a part or a tool again starts a new one. */
export function drawing(s: Placing): Readonly<Drawing> {
  const { generation } = placementDraft(s);
  let found = drawings.get(s);
  if (!found || found.generation !== generation) {
    found = { generation, points: [], path: DEFAULT_PATH };
    drawings.set(s, found);
  }
  return found;
}

export function setDrawing(s: Placing, points: readonly V3[], aim?: V3) {
  const { generation } = drawing(s);
  drawings.set(s, { generation, points: [...points], aim, path: pathOf(aim ? [...points, aim] : points) });
}

/** What to do next, for the placement panel; empty while another part is chosen. */
export function drawingStatus(s: Placing): string {
  if (!drawsPath(s)) return '';
  const copy = drawnPathCopy();
  const n = drawing(s).points.length;
  return n ? fill(copy.next, { n }) : copy.start;
}
