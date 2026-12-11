import type { EditorState } from './state.ts';
import { PARTS, type Link } from '../shared/machine.ts';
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

export function connectPart(s: EditorState, id: string, targetPort?: Link['targetPort']) {
  if (!id) return;
  const unavailable = portUnavailable(s, readSaveStatus(s));
  if (unavailable) return updateFeedback('notice', unavailable);
  if (s.firstLink !== id && !canConnect(s.design.links, s.level))
    return updateFeedback('notice', 'All connector allowances are used. Remove a connection before adding another.');
  if (s.firstLink === id) {
    clearPortConnection(s);
    updateFeedback('notice', 'Connection cancelled.');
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
      (first ? PARTS[first.kind].name + ' selected. Choose the second part.' : 'Choose the second part.') +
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
  updateFeedback(
    'notice',
    link.type === 'wire'
      ? 'Signal wire connected' + (link.targetPort ? ' to ' + link.targetPort.toUpperCase() : '') + '.'
      : link.type === 'hose'
        ? 'Air hose connected: AIR OUT to AIR IN.'
        : link.type === 'gear'
          ? 'Gears meshed.'
          : link.type === 'rack'
            ? 'Rack and pinion connected.'
            : link.type === 'belt'
              ? 'Drive belt connected.'
              : link.type === 'rope'
                ? 'Rope connected. Its maximum length is fixed.'
                : isHoistType(link.type)
                  ? 'Hoist side connected. Connect a load to the other side as well.'
                  : link.type === 'weld'
                    ? 'Rigid joint connected.'
                    : 'Spring connected.',
  );
  return true;
}
