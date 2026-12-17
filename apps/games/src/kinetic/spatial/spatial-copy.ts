import { defineCopy, fill } from '../i18n/define.ts';
import ru from '../i18n/text/spatial-editor/ru.ts';
import de from '../i18n/text/spatial-editor/de.ts';
import fr from '../i18n/text/spatial-editor/fr.ts';
import es from '../i18n/text/spatial-editor/es.ts';
import zh from '../i18n/text/spatial-editor/zh.ts';
import ja from '../i18n/text/spatial-editor/ja.ts';
import ko from '../i18n/text/spatial-editor/ko.ts';
import nb from '../i18n/text/spatial-editor/nb.ts';
import type { FieldResult, PoseField } from './inspector-fields.ts';
import type { Refusal } from './overlap.ts';
import type { SpatialView } from './types.ts';

const en = {
  viewMenu: 'Spatial view',
  views: { perspective: 'Perspective', front: 'Front', top: 'Top', side: 'Side' } satisfies Record<SpatialView, string>,
  viewHint: 'Perspective orbits freely. In a projection, dragging moves a part only in that plane.',
  refusals: {
    part: 'Overlaps {name}. Move it or pick another spot.',
    wall: 'Goes into a mission wall. Pick another spot.',
    bounds: 'Outside the build space. Move it closer to the centre.',
  } satisfies Record<Refusal['reason'], string>,
  fields: {
    x: 'X',
    y: 'Y',
    z: 'Z (depth)',
    yaw: 'Yaw',
    pitch: 'Pitch',
    roll: 'Roll',
  } satisfies Record<PoseField, string>,
  fieldErrors: { number: 'Type a number.', range: 'Type a value from {min} to {max}.' },
  heightHandle: 'Drag X, Y or Z on a selected part to move along one axis. Shift + wheel changes height.',
  depthCut: 'Depth cut',
  describe: '{name}: height {height}, depth {depth}, facing {direction}.',
  upright: 'pointing straight up or down',
  directions: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
  keys: 'Arrows move along X and Z. Page Up and Page Down change height. R, T and Y turn about X, Y and Z; Shift turns back, Alt drops the 15° step.',
};
type Text<T> = {
  [K in keyof T]: T[K] extends string ? string : T[K] extends readonly string[] ? string[] : Text<T[K]>;
};
export type SpatialEditorText = Text<typeof en>;

const resolve = defineCopy('spatial-editor', en, { ru, de, fr, es, zh, ja, ko, nb });

export function spatialCopy(locale?: string) {
  const copy = resolve(locale);
  return {
    ...copy,
    refusal: (found: Refusal, name: (id: string) => string) =>
      found.reason === 'bounds' ? copy.refusals.bounds : fill(copy.refusals[found.reason], { name: name(found.id) }),
    fieldError: (result: FieldResult) =>
      'pose' in result
        ? ''
        : result.error === 'number'
          ? copy.fieldErrors.number
          : fill(copy.fieldErrors.range, result),
    /** Spoken summary of a part's place: height, depth and the compass point it faces. */
    describe: (name: string, height: number, depth: number, point: number) =>
      fill(copy.describe, { name, height, depth, direction: point < 0 ? copy.upright : copy.directions[point] }),
  };
}
