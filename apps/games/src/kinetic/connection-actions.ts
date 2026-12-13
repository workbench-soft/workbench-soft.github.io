import type { EditorState } from './state.ts';
import type { Link } from '../shared/machine.ts';
import { updateFeedback } from './feedback-ui.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { isHoistType } from '../shared/machine-hoist-rules.ts';
import { canConnect } from '../shared/machine-wires.ts';
import { readSaveStatus } from './save-status-state.ts';
import { portUnavailable } from './port-authoring-availability.ts';
import { beginPortConnection, clearPortConnection, selectedPort, sourcePort } from './port-authoring-state.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { portProblem } from './port-authoring-problem.ts';
import { connectionTargetNotice } from './connection-target-guidance.ts';
import { connectionCopy } from './connection-copy.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';

export function connectPart(s: EditorState, id: string, targetPort?: Link['targetPort']) {
  if (!id) return;
  const unavailable = portUnavailable(s, readSaveStatus(s));
  if (unavailable) return updateFeedback('notice', unavailable);
  if (s.firstLink !== id && !canConnect(s.design.links, s.level))
    return updateFeedback('notice', connectionCopy().allowancesRemove);
  if (s.firstLink === id) {
    clearPortConnection(s);
    updateFeedback('notice', connectionCopy().cancelled);
  } else if (s.firstLink) {
    const link = portCandidate(
      s.design,
      s.level,
      s.firstLink,
      id,
      sourcePort(s),
      targetPort ?? selectedPort(s, id),
      targetPort,
    )?.link;
    if (!link) updateFeedback('notice', portProblem(s, id, targetPort));
    else if (!submitPartConnection(s, link)) return;
  } else {
    beginPortConnection(s, id);
    const first = s.design.parts.find((p) => p.id === id);
    updateFeedback(
      'notice',
      (first ? fill(connectionCopy().selected, { part: partName(first.kind) }) : connectionCopy().chooseSecond) +
        connectionTargetNotice(s),
    );
  }
  updateConnectionControls(s);
  s.invalidate();
}

// The caller resolves and validates the candidate against the current design.
export function submitPartConnection(s: EditorState, link: Link): boolean {
  if (!s.send({ t: 'link', from: link.from, to: link.to, targetPort: link.targetPort })) return false;
  clearPortConnection(s);
  const t = connectionCopy();
  updateFeedback(
    'notice',
    link.type === 'wire'
      ? link.targetPort
        ? fill(t.wireTo, { port: link.targetPort.toUpperCase() })
        : t.wire
      : link.type === 'hose' || link.type === 'gear' || link.type === 'rack' || link.type === 'belt'
        ? t[link.type]
        : link.type === 'rope'
          ? t.rope
          : isHoistType(link.type)
            ? t.hoist
            : link.type === 'weld'
              ? t.weld
              : t.spring,
  );
  return true;
}
