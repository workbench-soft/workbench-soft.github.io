import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import { applyRunView } from './run-control-state.ts';
import { syncRunOutbox } from './run-outbox-ui.ts';
import { readRunControl } from './run-switch-model.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { inspector } from './inspector.ts';
import { leaveSceneEditing } from './run-phase-ui.ts';

export function applyRunEvent(s: EditorState, msg: Extract<Incoming, { t: 'run-state' }>) {
  if (!s.revision || msg.rev !== s.revision.rev || !applyRunView(s, msg.runControl)) return;
  leaveSceneEditing(s, msg.runControl.phase);
  s.sound.sync(s.connected, msg.running);
  s.phase = msg.runControl.phase;
  s.running = s.phase === 'running';
  s.won = msg.won;
  s.runControl = readRunControl(msg);
  s.signals = new Set(msg.signals);
  updateGoalProgress(s, msg.progress, msg.deliveryChecks);
  syncRunOutbox(s);
  inspector(s);
  return true;
}
