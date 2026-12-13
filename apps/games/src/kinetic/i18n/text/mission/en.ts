/** English text for `mission-copy.ts`; every other language takes this shape. */
const en = {
  pickerLabel: 'MISSION',
  picker: 'Mission',
  freeWorkshop: 'Free workshop',
  objective: 'MISSION OBJECTIVE',
  progress: '{done} / {total} objectives complete',
  details: 'Objective details',
  accumulate: 'Complete all objectives during the same run; they can finish at different times.',
  together: 'Meet all objectives at the same time.',
  complete: 'Complete',
  pending: 'Pending',
  anyRoute: 'Complete any one of these event routes.',
  inOrder: 'Required events, in order.',
  ticks: 'Each event must start on a later tick than the previous one. 60 ticks = 1 second.',
  forbidden: 'These events must not occur:',
  needHint: 'Need a hint?',
  hints: 'Hints · {shown} / 3 revealed',
  hintIntro: 'Reveal one hint at a time. The final hint explains the construction.',
  loadingHint: 'Loading construction hint…',
  retryHint: 'Retry construction hint',
  revealConstruction: 'Reveal construction hint',
  revealDirection: 'Reveal direction hint',
  revealConcept: 'Reveal concept hint',
  taskParts: 'Parts for this task',
  piecesLeft: {
    one: '{n} piece left',
    few: '{n} pieces left',
    many: '{n} pieces left',
    other: '{n} pieces left',
  },
  types: {
    one: '{n} type',
    few: '{n} types',
    many: '{n} types',
    other: '{n} types',
  },
  taskHint: 'Choose a part, then tap or drag to place it.',
  allTaskParts: 'Show all task parts',
};

export default en;
export type MissionText = typeof en;
