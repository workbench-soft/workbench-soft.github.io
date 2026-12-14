import { advanceRun } from '../shared/machine-run-lifecycle.ts';
import {
  applySwitchEvent,
  MAX_SWITCH_EVENTS,
  validSwitchTarget,
  isToggleSwitch,
} from '../shared/machine-run-switch-events.ts';
import type { Command } from '../shared/machine-commands.ts';
import type { LocalRun } from './local-run.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { passiveRunEnd } from '../shared/machine-passive-run-end.ts';
import { terrainFailureCode } from '../shared/machine-terrain-failure-code.ts';

export function advanceLocalRun(run: LocalRun, milliseconds: number) {
  if (run.phase !== 'running') return;
  run.accrue(milliseconds);
  const overloaded = run.clock.isOverloaded();
  if (run.expired || overloaded) {
    run.phase = run.expired ? 'timeout' : 'paused';
    run.overloaded = overloaded;
    run.controlRev++;
    return;
  }
  const steps = run.availableSteps;
  for (let i = 0; i < steps; i++) {
    run.tick++;
    if (advanceRun(run.live, run.draft.backup.design, run.draft.backup.level)) {
      run.phase = 'victory';
      run.controlRev++;
      return;
    }
  }
  const level = getLevel(run.draft.backup.level);
  const failure =
    terrainFailureCode(level, run.live) ??
    (level && passiveRunEnd(run.live, run.draft.backup.design, level, run.tick));
  if (failure) {
    run.phase = 'paused';
    run.terrainNotice = failure;
    run.controlRev++;
    return;
  }
  if (run.expired) {
    run.phase = 'timeout';
    run.controlRev++;
  }
}

export function switchLocalRun(run: LocalRun, command: Command) {
  if (
    !['running', 'paused'].includes(run.phase) ||
    command.runId !== run.runId ||
    command.switchRevision !== run.events.length ||
    typeof command.id !== 'string' ||
    typeof command.on !== 'boolean'
  )
    return false;
  const part = run.live.find((item) => item.id === command.id);
  if (!validSwitchTarget(part, command.on)) return false;
  if (part && isToggleSwitch(part.kind) && (part.switchOn ?? false) === command.on) return true;
  if (run.events.length >= MAX_SWITCH_EVENTS) return false;
  const event = { tick: run.tick, partId: command.id, on: command.on };
  if (!applySwitchEvent(run.live, event)) return false;
  run.events.push(event);
  run.controlRev++;
  return true;
}
