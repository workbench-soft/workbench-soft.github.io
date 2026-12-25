import { defineCopy, fill } from './i18n/define.ts';
import { objectiveRuDe } from './i18n/custom-objective-ru-de.ts';
import { objectiveFrEs } from './i18n/custom-objective-fr-es.ts';
import { objectiveZhJa } from './i18n/custom-objective-zh-ja.ts';
import { objectiveKoNb } from './i18n/custom-objective-ko-nb.ts';

const en = {
  must: 'Part the payload must touch',
  mustNone: 'Any path',
  mustLine: 'The payload must touch: {part}',
  legend: 'Additional objectives',
  help: 'Up to three. Each objective part becomes a locked starting part. All objectives must be met at the same moment.',
  add: 'Add objective',
  remove: 'Remove objective {n}',
  kind: 'Objective {n} type',
  deliver: 'Deliver a payload',
  topple: 'Knock over a part',
  part: 'Objective {n} starting part',
  choose: 'Choose a part',
  destX: 'Objective {n} destination X',
  destY: 'Objective {n} destination Y',
  also: 'Also required at the same moment:',
  deliverLine: 'Deliver {part} to ({x}, {y})',
  toppleLine: 'Knock over {part} at ({x}, {y})',
  errors: {
    required: 'The part the payload must touch has to be in the player stock.',
    part: 'Choose a different loose starting part for each objective.',
    payload: 'Choose a loose payload for each delivery objective.',
    destination: 'Enter a destination within the workshop bounds.',
    kind: 'Choose a supported objective.',
    upright: 'Choose an upright part to topple.',
    limit: 'Choose at most three additional objectives.',
    missing: 'A starting part is missing from the captured workshop.',
    invalid: 'The mission objectives are invalid.',
    reveal: 'Choose what players may reveal.',
    hint: 'Write a hint before sharing it with players.',
    solution: 'The shared solution does not complete the mission.',
    lineage: 'Choose one of your own earlier revisions.',
    connection: 'These parts cannot be connected.',
    connectionBudget: 'Keep each kind of connection within its budget.',
  },
};
export type ObjectiveText = typeof en;
export type ObjectiveLangText = {
  [K in keyof ObjectiveText]: ObjectiveText[K] extends string ? string : Record<keyof ObjectiveText['errors'], string>;
};
type Label = Exclude<keyof ObjectiveText, 'errors'>;

const resolve = defineCopy('custom-objectives', en, {
  ...objectiveRuDe,
  ...objectiveFrEs,
  ...objectiveZhJa,
  ...objectiveKoNb,
});

export function objectiveCopy(locale?: string) {
  const text = resolve(locale);
  const format = (label: Label, values: Record<string, string | number> = {}) => fill(text[label], values);
  return { lang: text.lang, format };
}

// Shared rules throw `custom-objective:<code>`; other messages pass through unchanged.
export function objectiveErrorText(message: string, locale?: string) {
  const code = /^custom-objective:(\w+)$/.exec(message)?.[1];
  const errors = resolve(locale).errors as Record<string, string>;
  return code && Object.hasOwn(errors, code) ? errors[code]! : message;
}
