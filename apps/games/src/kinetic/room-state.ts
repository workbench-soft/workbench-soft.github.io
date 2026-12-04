import type { EditorState } from './state.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateAutosave } from './autosave-ui.ts';
import { updateRecentProjects } from './recent-project-ui.ts';
import { observeCampaign } from './campaign-notebook.ts';
import { updateCampaign } from './campaign-ui.ts';
import { readRunControl } from './run-switch-model.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { type Incoming } from './protocol.ts';

export function applyState(s: EditorState, msg: Extract<Incoming, { t: 'state' }>) {
  if (!s.connected && msg.recoveryNotice) updateFeedback('notice', msg.recoveryNotice);
  const reconnected = !s.connected;
  s.connected = true;
  updateFeedback('status', 'Connected');
  const oldDrag = s.drag && s.current.get(s.drag.id);
  const previousPart = oldDrag && s.design.parts.find((p) => p.id === oldDrag.id);
  s.design = msg.design;
  s.running = msg.running;
  s.runControl = readRunControl(msg);
  s.phase = msg.phase ?? (msg.running ? 'running' : msg.won ? 'victory' : 'edit');
  if (s.level !== msg.level) {
    s.firstLink = '';
    s.selectedLink = '';
    s.placement = null;
  }
  s.level = msg.level;
  s.won = msg.won;
  s.signals = new Set(msg.signals ?? []);
  if (s.firstLink && !s.design.parts.some((p) => p.id === s.firstLink)) s.firstLink = '';
  updateGoalProgress(s, msg.progress);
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
  if (!s.design.parts.some((p) => p.id === s.selected)) s.selected = '';
  if (s.drag && oldDrag && previousPart && !s.running && s.design.parts.some((p) => samePose(p, previousPart))) {
    s.current.set(oldDrag.id, oldDrag);
  } else if (s.drag) {
    s.drag = null;
    updateFeedback('notice', 'Move cancelled because the shared part or simulation changed.');
  }
  updateFeedback('people', msg.count + ' online');
  inspector(s);
}
