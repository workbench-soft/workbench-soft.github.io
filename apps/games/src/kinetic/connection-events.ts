import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import { updateFeedback } from './feedback-ui.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateSignalStatus } from './signal-status.ts';
import { readSoundFrame } from './sound-frame.ts';
import { updateTutorial } from './tutorial-bridge.ts';

export function applyRoomEvent(s: EditorState, msg: Incoming) {
  if (msg.t === 'frame') {
    updateGoalProgress(s, msg.progress);
    const signals = msg.signals ?? [];
    const changed = signals.length !== s.signals.size || signals.some((id) => !s.signals.has(id));
    s.sound.frame(readSoundFrame(msg.audio), msg.impact, changed);
    if (changed) {
      s.signals = new Set(signals);
      updateSignalStatus(s);
      updateTutorial(s);
    }
    for (const [id, x, y, a] of msg.live) {
      const p = s.targets.get(id);
      if (p) Object.assign(p, { x, y, a });
    }
  } else if (msg.t === 'cursor' && msg.id !== s.own) {
    s.cursors.set(msg.id, { x: msg.x, y: msg.y, at: performance.now() });
    clearTimeout(s.cursorExpiry);
    s.cursorExpiry = setTimeout(s.invalidate, 3050);
  } else if (msg.t === 'leave') {
    s.cursors.delete(msg.id);
  } else if (msg.t === 'notice') {
    updateFeedback('notice', msg.message);
  } else if (msg.t === 'peers') {
    updateFeedback('people', msg.count + ' online');
  }
}
