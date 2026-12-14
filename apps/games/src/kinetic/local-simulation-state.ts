import { rememberRunEnd, clearRunEnd } from './run-end-state.ts';
import { completedGoals } from '../shared/machine-objectives.ts';
import { deliveryChecks } from '../shared/machine-delivery-checks.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateSignalStatus } from './signal-status.ts';
import { observeCampaign } from './campaign-notebook.ts';
import { updateCampaign } from './campaign-ui.ts';
import { inspector } from './inspector.ts';
import type { EditorState } from './state.ts';
import type { LocalRun } from './local-run.ts';
import { locked } from '../shared/machine-levels.ts';
import type { Inventory } from '../shared/machine-level-types.ts';
import { applyLocalRunSound } from './sound-local.ts';
import { runClient } from './run-control-state.ts';
import { RUN_CAPABILITIES } from '../shared/machine-run-control-command.ts';
import { updateTransport } from './transport-ui.ts';
import { leaveSceneEditing } from './run-phase-ui.ts';
import { updateFeedback } from './feedback-ui.ts';
import { localRunIssue } from './terrain-reason.ts';
import { applyRunAir, applyRunMarks } from './run-marks.ts';
import { fireMarks } from '../shared/machine-fire-state.ts';
import { blowingParts } from '../shared/machine-air-marks.ts';

export function showLocalRun(s: EditorState, run: LocalRun, committed = false) {
  leaveSceneEditing(s, run.phase);
  if (committed && run.phase === 'victory' && !s.won && s.phase !== 'running') s.sound.victory();
  const signals = applyLocalRunSound(s, run);
  const changed = s.phase !== run.phase || s.runControl?.switchRevision !== run.events.length;
  const won = run.phase === 'victory';
  s.running = run.phase === 'running';
  s.phase = run.phase;
  s.won = won;
  s.runControl = run.runId ? { runId: run.runId, switchRevision: run.events.length } : undefined;
  if (run.phase === 'paused') rememberRunEnd(s, run.terrainNotice);
  else clearRunEnd(s);
  Object.assign(runClient(s), {
    capabilities: RUN_CAPABILITIES,
    view: {
      controlRev: run.controlRev,
      runId: run.runId,
      tick: run.tick,
      speed: run.speed,
      elapsedMs: run.elapsedMs,
      phase: run.phase,
    },
    pose: { runId: run.runId, controlRev: run.controlRev, tick: run.tick },
  });
  s.signals = new Set(signals);
  updateGoalProgress(s, completedGoals(run.live), deliveryChecks(run.live));
  s.current.clear();
  s.targets.clear();
  for (const part of run.live) {
    s.current.set(part.id, { ...part });
    s.targets.set(part.id, { ...part });
  }
  applyRunMarks(s, fireMarks(run.live));
  applyRunAir(s, blowingParts(run.live));
  updateSignalStatus(s);
  if (changed) {
    if (run.terrainNotice) updateFeedback('notice', localRunIssue(run.terrainNotice, s.level) ?? '');
    updateCampaign(s);
    const inventory: Inventory = {};
    for (const part of run.draft.backup.design.parts)
      if (!locked(part.id)) inventory[part.kind] = (inventory[part.kind] ?? 0) + 1;
    void observeCampaign(s, { elapsedMs: Math.round(run.elapsedMs), inventory });
    inspector(s);
  }
  s.invalidate();
  updateTransport(s);
}
