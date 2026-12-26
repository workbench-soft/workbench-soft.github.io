import type { Level } from '../shared/machine-level-types.ts';
import { v3RampSpot } from '../shared/machine-v3-ramp.ts';
import { v3Shape } from '../shared/machine-v3-shape.ts';
import { fill } from './i18n/define.ts';
import { difficultyText, missionText } from './mission-text.ts';
import type { LevelText } from './mission-generated-text.ts';

/** A wall board in the shown language. The board itself carries the English, so no English table loads here. */
export function v3LevelText(id: number, level: Level): LevelText {
  const difficulty = level.difficulty && difficultyText(level.difficulty);
  const title = missionText('template.v3.title', '');
  if (!title) return { title: level.title, description: level.description, hint: level.hint, difficulty };
  const shape = v3Shape(id);
  const text = (field: string) => missionText(`v3.${shape.variant}.${field}`, '');
  return {
    title: fill(title, { n: shape.seed, title: text('title') }),
    description: text('description'),
    hint: text('hint') + ' ' + fill(missionText('v3.place', ''), v3RampSpot(shape).place),
    difficulty,
  };
}
