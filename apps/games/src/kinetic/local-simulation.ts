import type { EditorState } from './state.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { Command } from '../shared/machine-commands.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { LocalRun } from './local-run.ts';
import { LocalRunPersistence } from './local-run-persistence.ts';
import { showLocalRun } from './local-simulation-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { localRunSaver } from './local-run-save.ts';
import { localRunCompatibility, SLOW_RUN_NOTICE } from './local-run-compatibility.ts';

export function createLocalSimulation(s: EditorState) {
  const persistence = new LocalRunPersistence();
  let run: LocalRun | undefined;
  let unavailable: string | undefined;
  let previous = performance.now();
  let saved = previous;
  let timer: ReturnType<typeof setInterval> | undefined;
  const show = () => {
    if (run) showLocalRun(s, run);
    if (run?.phase === 'running') timer ??= setInterval(advance, 1000 / 15);
    else {
      clearInterval(timer);
      timer = undefined;
    }
  };
  const persist = localRunSaver(s, persistence, () => run, show);
  const pause = () => {
    if (run?.phase === 'running') {
      run.pause();
      show();
      persist();
    }
  };
  const visibility = () => {
    if (document.visibilityState === 'hidden') pause();
  };
  document.addEventListener('visibilitychange', visibility);
  function advance() {
    const now = performance.now();
    const elapsed = now - previous;
    previous = now;
    if (!run || run.phase !== 'running') return;
    if (elapsed > 2000) {
      pause();
      return;
    }
    run.advance(elapsed);
    if (run.overloaded) updateFeedback('notice', SLOW_RUN_NOTICE);
    show();
    if (now - saved >= 4000 || run.phase !== 'running') {
      saved = now;
      persist();
    }
  }
  return {
    async reset(draft: LocalDraft) {
      run?.pause();
      const current = new LocalRun(draft);
      run = current;
      const blocked = await localRunCompatibility(draft.backup);
      const notice = blocked ?? (await persistence.load(current));
      if (run !== current) return;
      unavailable = blocked;
      if (notice) updateFeedback('notice', notice);
      previous = saved = performance.now();
      show();
    },
    dispatch(value: object) {
      const command = value as Command;
      if (!['play', 'pause', 'reset', 'run-switch'].includes(command.t)) return false;
      if (!run) return true;
      if (unavailable) {
        updateFeedback('notice', unavailable);
        return true;
      }
      if (command.t === 'play') {
        const issue = mechanicalRunIssue(run.draft.backup.design, run.draft.backup.level);
        if (issue) {
          updateFeedback('notice', issue);
          return true;
        }
        if (run.phase === 'victory') run = new LocalRun(run.draft);
        run.play();
        previous = saved = performance.now();
        s.sound.unlock();
      } else if (command.t === 'pause') run.pause();
      else if (command.t === 'reset') run = new LocalRun(run.draft);
      else if (!run.switch(command)) updateFeedback('notice', 'That switch action is no longer available.');
      show();
      persist();
      return true;
    },
    dispose() {
      pause();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
    },
  };
}
