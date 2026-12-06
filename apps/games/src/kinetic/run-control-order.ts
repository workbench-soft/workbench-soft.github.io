import type { RunControlView } from '../shared/machine-run-control-command.ts';

export function runViewFollows(previous: RunControlView, next: RunControlView) {
  if (next.controlRev !== previous.controlRev) return next.controlRev > previous.controlRev;
  return next.runId === previous.runId && next.tick >= previous.tick && next.elapsedMs >= previous.elapsedMs;
}
