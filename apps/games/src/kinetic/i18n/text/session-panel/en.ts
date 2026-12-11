/** English text for `session-panel-copy.ts`; every other language takes this shape. */
const en = {
  undo: 'Undo',
  redo: 'Redo',
  retained: {
    one: '{n} rejected edit retained locally.',
    few: '{n} rejected edits retained locally.',
    many: '{n} rejected edits retained locally.',
    other: '{n} rejected edits retained locally.',
  },
  noneSaved: 'No rejected edits saved.',
  readFailed: 'Could not read saved edits. Please try again.',
  rejectedTitle: 'Saved rejected edits',
  loading: 'Loading…',
  load: 'Load saved edits',
  chooseSaved: 'Choose saved edit',
  chooseEdit: 'Choose an edit',
  historyAction: 'saved history action',
  connectionOrPart: 'connection or part',
  reviewHistory: 'Review history action',
  reviewRetry: 'Review and retry edit',
  original: 'Original edit data (select and copy to keep a backup)',
  speedSummary: '{speed}×, simulation speed and timing',
  timing: 'Simulation timing',
  speed: 'Simulation speed',
  quarter: 'Quarter speed',
  half: 'Half speed',
  normal: 'Normal speed',
  double: 'Double speed',
  physics: 'Physics stays at 60 fixed steps per second of simulation.',
  stepHelp:
    'Step advances 1/60 second while paused. Runs end at 120 active or simulated seconds. Reset returns to editing at 1× speed.',
  notice: 'Workbench notice',
  openAria: 'Open shared mission',
  sharedIntro: 'Open a verified custom mission without an account. Your attempt remains local to this device.',
  linkLabel: 'Mission access link or code',
  open: 'Open shared mission',
  secretNote:
    'If a link was opened here, its secret has been removed from the address bar. Keep the original link to reopen it.',
};

export default en;
export type SessionPanelText = typeof en;
