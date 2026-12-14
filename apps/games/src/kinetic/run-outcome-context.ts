import { getLevel } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { attemptReturn } from './attempt-return.ts';
import { runEndReason, clearRunEnd } from './run-end-state.ts';
import { localRunIssue } from './terrain-reason.ts';
import { objectiveRows } from './objective-model.ts';
import { announceMissionAttempt } from './mission-attempt-announcement.ts';
import { currentDeliveryChecks } from './delivery-check-state.ts';
import { deliveryCheckText } from './delivery-check-copy.ts';

type Controls = { canControl: boolean; reset: () => void };

function focusHint(hint: HTMLDetailsElement) {
  if (!hint.isConnected) return;
  for (let node: HTMLElement | null = hint; node; node = node.parentElement)
    if (node instanceof HTMLDetailsElement) node.open = true;
  hint.querySelector('summary')?.focus({ preventScroll: false });
}

export function openHint() {
  const hint = document.getElementById('mission-hint');
  if (!(hint instanceof HTMLDetailsElement)) return;
  const toggle = document.getElementById('toggle-objective');
  if (toggle?.getAttribute('aria-expanded') === 'false') {
    toggle.click();
    requestAnimationFrame(() => focusHint(hint));
  } else focusHint(hint);
}

export function runOutcomeContext(s: EditorState, controls: Controls) {
  const mission = getLevel(s.level);
  const end = runEndReason(s);
  const attempt = attemptReturn(s, controls, !!s.localSend || s.member?.role === 'owner', end);
  if (s.phase === 'running' && !attempt) clearRunEnd(s);
  const progress = attempt?.progress ?? s.goalProgress;
  const checks = attempt?.deliveryChecks ?? currentDeliveryChecks(s);
  const phase = attempt || end ? 'timeout' : s.phase;
  const reason = localRunIssue(attempt?.reason ?? end, s.level);
  const unmet =
    mission && phase === 'timeout'
      ? objectiveRows(mission, progress, false)
          .filter((row) => !row.done)
          .map(({ index, label }) => {
            const check = checks.find((item) => item.index === index);
            return { index, label: check ? label + ' — ' + deliveryCheckText(check) : label };
          })
      : [];
  announceMissionAttempt(mission && s.connected ? phase : 'edit');
  return { mission, attempt, progress, phase, reason, unmet };
}
