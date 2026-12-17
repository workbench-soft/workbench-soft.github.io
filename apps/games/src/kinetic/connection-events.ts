import { rememberRunEnd } from './run-end-state.ts';
import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import { updateFeedback } from './feedback-ui.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateSignalStatus } from './signal-status.ts';
import { acceptRunFrame } from './run-control-state.ts';
import { acceptFrameSequence } from './run-frame-filter.ts';
import { syncRunOutbox } from './run-outbox-ui.ts';
import { updateRunClock } from './run-clock-ui.ts';
import { readSoundFrame } from './sound-frame.ts';
import { updateTutorial } from './tutorial-bridge.ts';
import { receivePresenceEvent } from './presence-events.ts';
import { localRunIssue } from './terrain-reason.ts';
import { applyRunAir, applyRunMarks } from './run-marks.ts';
import { adoptShots } from './run-shots.ts';
import { readFramePose } from '../shared/machine-space-frame.ts';
import { knownServerText } from './server-text-copy.ts';
import { feedbackCopy } from './feedback-copy.ts';
import { fill } from './i18n/define.ts';

export function applyRoomEvent(s: EditorState, msg: Incoming) {
  if (receivePresenceEvent(s, msg)) return;
  if (msg.t === 'frame') {
    if (!acceptFrameSequence(s, msg) || !acceptRunFrame(s, msg)) return;
    updateGoalProgress(s, msg.progress, msg.deliveryChecks);
    const signals = msg.signals ?? [];
    const changed = signals.length !== s.signals.size || signals.some((id) => !s.signals.has(id));
    s.sound.frame(readSoundFrame(msg.audio), msg.impact, changed);
    if (changed) {
      s.signals = new Set(signals);
      updateSignalStatus(s);
      updateTutorial(s);
    }
    applyRunMarks(s, msg.marks);
    applyRunAir(s, msg.air);
    adoptShots(s, msg.live);
    for (const pose of msg.live) {
      const p = s.targets.get(pose[0]);
      if (p) Object.assign(p, readFramePose(pose));
    }
    syncRunOutbox(s);
    updateRunClock(s);
  } else if (msg.t === 'cursor' && msg.id !== s.own) {
    s.cursors.set(msg.id, { x: msg.x, y: msg.y, at: performance.now() });
    clearTimeout(s.cursorExpiry);
    s.cursorExpiry = setTimeout(s.invalidate, 3050);
  } else if (msg.t === 'leave') {
    s.cursors.delete(msg.id);
  } else if (msg.t === 'notice') {
    if (s.phase === 'running') rememberRunEnd(s, msg.message);
    updateFeedback('notice', knownServerText(msg.message, msg.code) ?? localRunIssue(msg.message, s.level) ?? '');
  } else if (msg.t === 'peers') {
    updateFeedback('people', fill(feedbackCopy().online, { n: msg.count }));
  }
}
