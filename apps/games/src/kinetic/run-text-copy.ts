import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/run-text/ru.ts';
import de from './i18n/text/run-text/de.ts';
import fr from './i18n/text/run-text/fr.ts';
import es from './i18n/text/run-text/es.ts';
import zh from './i18n/text/run-text/zh.ts';
import ja from './i18n/text/run-text/ja.ts';
import ko from './i18n/text/run-text/ko.ts';
import nb from './i18n/text/run-text/nb.ts';

const en = {
  reconnect: 'Reconnect before controlling the simulation.',
  editorRole: 'An editor role is required to control the simulation.',
  reloadStorage: 'Reload to recover simulation storage.',
  waitDesign: 'Wait for the design to finish saving.',
  waitAction: 'Waiting for the saved simulation action to be confirmed.',
  noStepSpeed: 'Step and speed are unavailable in this room. Reconnect to check support.',
  resetToRun: 'Reset the simulation to start another run.',
  pauseToStep: 'Pause the simulation before stepping.',
  moveBeforeStep: 'Move cancelled before stepping the simulation.',
  leftEdit: 'Move cancelled because the simulation left Edit. Reset the simulation before editing.',
  otherTab: 'Another tab has a pending simulation action. Recovering that action first.',
  storagePending: 'Simulation storage is unavailable. Reload to recover the pending action.',
  storageContinue: 'Simulation storage is unavailable. Reload before continuing.',
  waitOrReconnect: 'Wait for the saved simulation action or reconnect before controlling the simulation.',
  conflict: 'The simulation changed before your action. Review its current state and try again.',
  unavailable: 'That simulation action is unavailable in the current state.',
  played: 'Run action confirmed.',
  paused: 'Pause saved.',
  reset: 'Simulation reset. Blueprint retained.',
  level: 'Mission changed and saved.',
  step: 'Advanced one step to tick {tick}.',
  speed: 'Simulation speed set to {speed}×.',
  labels: {
    'local-saving': 'Saving local project…',
    'local-saved': 'Project saved on this device.',
    'local-conflict': 'Project changed in another tab. Your attempted edit is available to export or save separately.',
    'local-conflict-saved':
      'Project changed in another tab. Your attempted edit was saved as a separate recovered project.',
    'local-error': 'Local save failed. Export your attempted edit or save it as a separate project.',
    'local-unavailable': 'Local project unavailable. Choose another project or restore a saved revision.',
    'local-run-error': 'The run checkpoint could not be saved. Your saved blueprint is intact.',
    loading: 'Opening local edit storage…',
    offline: 'Offline — waiting for room connection.',
    saving: 'Saving edit — awaiting confirmation…',
    waiting: 'Pending edit retained — waiting for synchronization.',
    saved: 'All local edits confirmed by the room.',
    conflict: 'Edit conflict — original change retained locally.',
    rejected: 'Edit rejected — original change retained locally.',
    error: 'Local edit storage unavailable — reload before editing.',
    viewer: 'View only — following the shared room.',
    legacy: 'Connected — durable edit recovery unavailable on this client.',
    unsupported: 'Unsupported room edit protocol — editing unavailable.',
  },
};

export type RunText = typeof en;

/** Simulation control reasons, run results and the save status line. */
export const runTextCopy = defineCopy('run.text', en, { ru, de, fr, es, zh, ja, ko, nb });
