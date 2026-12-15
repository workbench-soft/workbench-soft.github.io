import type { EditorState } from './state.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateAutosave } from './autosave-ui.ts';
import { updateRecentProjects } from './recent-project-ui.ts';
import { observeCampaign } from './campaign-notebook.ts';
import { updateCampaign } from './campaign-ui.ts';
import { readRunControl } from './run-switch-model.ts';
import { restorePartDrag } from './part-drag.ts';
import { updateFeedback } from './feedback-ui.ts';
import { serverText } from './server-text-copy.ts';
import { fill } from './i18n/define.ts';
import { feedbackCopy } from './feedback-copy.ts';
import { inspector } from './inspector.ts';
import { type Incoming } from './protocol.ts';
import { reconcileSelection, selectOnly } from './selection-state.ts';
import { restoreGroupDrag } from './group-drag.ts';
import { restoreRotationDrag } from './rotation-finish.ts';
import { finishMarquee } from './selection-marquee.ts';
import { applyHistoryView } from './history-state.ts';
import { applyRunSnapshot, runSnapshotFollows } from './run-control-state.ts';
import { applySoundState } from './sound-state.ts';
import { leaveSceneEditing } from './run-phase-ui.ts';
import { inspectionState } from './inspection-state.ts';
import { rememberPolicy } from './room-policy-state.ts';
import { rememberRecords } from './room-records-state.ts';
import { fitMissionOnEntry } from './mission-entry-fit.ts';
import { selectWorkshopSoundtrack } from './soundtrack-control.ts';

export function applyState(s: EditorState, msg: Extract<Incoming, { t: 'state' }>) {
  if (!runSnapshotFollows(s, msg)) return;
  const phase = msg.phase ?? (msg.running ? 'running' : msg.won ? 'victory' : 'edit');
  leaveSceneEditing(s, phase);
  applySoundState(s, msg);
  if (!s.connected && msg.recoveryNotice) updateFeedback('notice', serverText(msg.recoveryNotice));
  const reconnected = !s.connected;
  applyRunSnapshot(s, msg);
  inspectionState(s).supported = msg.inspectionProtocol === 1;
  rememberPolicy(s, msg.policy);
  rememberRecords(s, msg);
  s.connected = true;
  updateFeedback('status', feedbackCopy().connected);
  const oldDrag = s.drag && s.current.get(s.drag.id);
  s.design = msg.design;
  s.running = msg.running;
  s.runControl = readRunControl(msg);
  s.phase = phase;
  applyHistoryView(s, msg.history);
  const replaced = s.level !== msg.level;
  if (replaced) {
    s.firstLink = '';
    s.selectedLink = '';
    s.placement = null;
    selectOnly(s, '');
  }
  if (replaced || s.phase !== 'edit') finishMarquee(s, false);
  s.level = msg.level;
  if (replaced) selectWorkshopSoundtrack(s.level);
  s.won = msg.won;
  s.signals = new Set(msg.signals ?? []);
  if (s.firstLink && !s.design.parts.some((p) => p.id === s.firstLink)) s.firstLink = '';
  updateGoalProgress(s, msg.progress, msg.deliveryChecks);
  updateCampaign(s, msg.roomCompleted, reconnected);
  observeCampaign(s);
  updateRecentProjects(s, reconnected);
  updateAutosave(s);
  s.current.clear();
  s.targets.clear();
  for (const b of msg.live) {
    s.current.set(b.id, { ...b });
    s.targets.set(b.id, { ...b });
  }
  reconcileSelection(
    s,
    s.design.parts.map((part) => part.id),
  );
  const group = restoreGroupDrag(s, replaced);
  restoreRotationDrag(s, replaced);
  if (!group) restorePartDrag(s, oldDrag, replaced);
  updateFeedback('people', fill(feedbackCopy().online, { n: msg.count }));
  inspector(s);
  fitMissionOnEntry(s);
}
