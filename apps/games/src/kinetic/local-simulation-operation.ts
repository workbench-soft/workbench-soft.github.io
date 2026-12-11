import { parseRunCommand } from '../shared/machine-run-control-envelope.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import type { Command } from '../shared/machine-commands.ts';
import { LocalRun } from './local-run.ts';
import { localRunCopy } from './local-run-copy.ts';
import { localRunIssue } from './terrain-reason.ts';

export const localSimulationCommand = (value: object) =>
  't' in value && ['play', 'pause', 'reset', 'run-switch', 'run-command'].includes(String(value.t));

export function applyLocalSimulationOperation(run: LocalRun, value: object): LocalRun {
  const legacy = value as Command;
  if ('t' in value && value.t === 'run-command') {
    const command = parseRunCommand(value);
    if (
      !command ||
      command.expectedRev !== run.draft.revision ||
      command.expectedControlRev !== run.controlRev ||
      command.runId !== (run.runId ?? null)
    )
      throw Error(localRunCopy().changed);
    const op = command.op;
    if (op.t === 'step' ? op.expectedTick !== run.tick || !run.step() : !run.setSpeed(op.speed))
      throw Error(localRunCopy().actionGone);
  } else if (legacy.t === 'reset' || (legacy.t === 'play' && run.phase === 'victory')) {
    const next = new LocalRun(run.draft);
    next.controlRev = run.controlRev + (legacy.t === 'reset' ? 1 : 0);
    if (legacy.t === 'play') next.play();
    return next;
  } else if (legacy.t === 'play') {
    const issue = mechanicalRunIssue(run.draft.backup.design, run.draft.backup.level);
    if (issue || !run.play()) throw Error(localRunIssue(issue, run.draft.backup.level) || localRunCopy().resetFirst);
  } else if (legacy.t === 'pause') run.pause();
  else if (!run.switch(legacy)) throw Error(localRunCopy().switchGone);
  return run;
}
