import type { EditorState } from './state.ts';
import { text } from './dom.ts';
import { inspector } from './inspector.ts';
import { finish } from './pointer-input.ts';
import { type Incoming } from './protocol.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateSignalStatus } from './signal-status.ts';
import { applyState } from './room-state.ts';
import { rememberRoom } from './room-resume.ts';

export function connect(s: EditorState) {
  const host =
    location.protocol === 'capacitor:' || location.protocol === 'ionic:' ? 'games.workbench-soft.com' : location.host;
  const socket = new WebSocket(
    (location.protocol === 'http:' ? 'ws:' : 'wss:') + '//' + host + '/games/ws/machine/' + s.room,
  );
  s.socket = socket;
  socket.addEventListener('open', () => {
    s.retry = 0;
    text('status', 'Synchronizing…');
    inspector(s);
  });
  socket.addEventListener('close', () => {
    s.connected = false;
    s.running = false;
    s.signals.clear();
    s.firstLink = '';
    s.activePointer = null;
    finish(s, false);
    s.cursors.clear();
    clearTimeout(s.cursorExpiry);
    inspector(s);
    text('status', 'Reconnecting…');
    setTimeout(() => connect(s), Math.min(10000, 700 * 2 ** Math.min(s.retry++, 4)));
  });
  socket.addEventListener('error', () => socket.close());
  socket.addEventListener('message', (event) => {
    let msg: Incoming;
    try {
      msg = JSON.parse(String(event.data)) as Incoming;
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'welcome') s.own = msg.id;
    if (msg.t === 'state') {
      if (s.connected && !s.won && msg.won) s.sound.victory();
      if (!s.connected) rememberRoom(s.room);
      applyState(s, msg);
    } else if (msg.t === 'frame') {
      s.sound.impact(msg.impact ?? 0);
      updateGoalProgress(s, msg.progress);
      const signals = msg.signals ?? [];
      if (signals.length !== s.signals.size || signals.some((id) => !s.signals.has(id))) {
        s.signals = new Set(signals);
        updateSignalStatus(s);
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
      text('notice', msg.message);
    } else if (msg.t === 'peers') {
      text('people', msg.count + ' online');
    }
    s.invalidate();
  });
}
