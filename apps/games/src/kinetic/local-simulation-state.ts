import { activeSignals } from '../shared/machine-signals.ts';
import { completedGoals } from '../shared/machine-objectives.ts';
import { drainImpact } from '../shared/machine-impacts.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateSignalStatus } from './signal-status.ts';
import { observeCampaign } from './campaign-notebook.ts';
import { updateCampaign } from './campaign-ui.ts';
import { inspector } from './inspector.ts';
import type { EditorState } from './state.ts';
import type { LocalRun } from './local-run.ts';
import { locked } from '../shared/machine-levels.ts';
import type { Inventory } from '../shared/machine-level-types.ts';

export function showLocalRun(s: EditorState, run: LocalRun) {
  const changed = s.phase !== run.phase || s.runControl?.switchRevision !== run.events.length;
  const won = run.phase === 'victory';
  if (won && !s.won) s.sound.victory();
  s.running = run.phase === 'running';
  s.phase = run.phase;
  s.won = won;
  s.runControl = run.runId ? { runId: run.runId, switchRevision: run.events.length } : undefined;
  s.signals = new Set(activeSignals(run.live));
  updateGoalProgress(s, completedGoals(run.live));
  s.current.clear();
  s.targets.clear();
  for (const part of run.live) {
    s.current.set(part.id, { ...part });
    s.targets.set(part.id, { ...part });
  }
  s.sound.impact(drainImpact(run.live));
  updateSignalStatus(s);
  if (changed) {
    updateCampaign(s);
    const inventory: Inventory = {};
    for (const part of run.draft.backup.design.parts)
      if (!locked(part.id)) inventory[part.kind] = (inventory[part.kind] ?? 0) + 1;
    void observeCampaign(s, { elapsedMs: Math.round(run.elapsedMs), inventory });
    inspector(s);
  }
  s.invalidate();
}
