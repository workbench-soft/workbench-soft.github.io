import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateCampaign } from './campaign-ui.ts';
import { type Part } from '../shared/machine.ts';
import { el, text } from './dom.ts';
import { inspector } from './inspector.ts';
import { type Incoming } from './protocol.ts';

export function applyState(s: EditorState, msg: Extract<Incoming, { t: 'state' }>) {
  s.connected = true;
  text('status', 'Connected');
  const oldDrag = s.drag && s.current.get(s.drag.id);
  const previousPart = oldDrag && s.design.parts.find((p) => p.id === oldDrag.id);
  s.design = msg.design;
  s.running = msg.running;
  s.phase = msg.phase ?? (msg.running ? 'running' : msg.won ? 'victory' : 'edit');
  if (s.level !== msg.level) {
    el<HTMLDetailsElement>('mission-hint').open = false;
    s.firstLink = '';
    s.selectedLink = '';
    s.placement = null;
  }
  s.level = msg.level;
  s.won = msg.won;
  s.signals = new Set(msg.signals ?? []);
  if (s.firstLink && !s.design.parts.some((p) => p.id === s.firstLink)) s.firstLink = '';
  updateGoalProgress(s, msg.progress);
  updateCampaign(s);
  el('objective').hidden = s.level === -1;
  el('victory').hidden = !s.won;
  const mission = getLevel(s.level);
  if (mission) {
    text('objective-title', mission.title);
    text('objective-copy', mission.description);
    el('mission-hint').hidden = !mission.hint;
    text('hint-copy', mission.hint ?? '');
  }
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
  }
  text('people', msg.count + ' online');
  inspector(s);
}

function samePose(a: Part, b: Part) {
  return a.id === b.id && a.x === b.x && a.y === b.y && a.a === b.a && a.kind === b.kind;
}
