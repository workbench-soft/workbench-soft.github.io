import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { PARTS, type Link } from '../shared/machine.ts';
import { updateFeedback } from './feedback-ui.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { isHoistType } from '../shared/machine-hoist-rules.ts';
import { canConnect, makeConnection } from '../shared/machine-wires.ts';
import { selectionCount } from './selection-state.ts';

export function connectPart(s: EditorState, id: string, targetPort?: Link['targetPort']) {
  if (!id || selectionCount(s) > 1 || !canEditScene(s)) return;
  if (s.firstLink !== id && !canConnect(s.design.links, s.level)) return;
  if (s.firstLink === id) {
    s.firstLink = '';
    updateFeedback('notice', 'Connection cancelled.');
  } else if (s.firstLink) {
    const a = s.design.parts.find((p) => p.id === s.firstLink);
    const b = s.design.parts.find((p) => p.id === id);
    const link = a && b && makeConnection(a, b, s.design.links, s.level, 'preview', s.design.parts, targetPort);
    if (!link)
      updateFeedback(
        'notice',
        'These parts cannot connect. Check the input, output, rotor spacing and available connectors.',
      );
    else {
      if (!s.send({ t: 'link', from: s.firstLink, to: id, targetPort: link.targetPort })) return;
      s.firstLink = '';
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
    }
  } else {
    s.firstLink = id;
    const first = s.design.parts.find((p) => p.id === id);
    updateFeedback(
      'notice',
      first ? PARTS[first.kind].name + ' selected. Choose the second part.' : 'Choose the second part.',
    );
  }
  updateConnectionControls(s);
  s.invalidate();
}
