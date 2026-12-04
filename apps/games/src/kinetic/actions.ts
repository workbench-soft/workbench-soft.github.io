import type { EditorState } from './state.ts';
import { defaultOrientation, ROTATION_STEP } from '../shared/machine-mechanism-actions.ts';
import { PARTS, WORLD, type Link } from '../shared/machine.ts';
import { locked, isLevel } from '../shared/machine-levels.ts';
import { updateFeedback } from './feedback-ui.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import { snapPoint } from './grid-snap.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { isHoistType } from '../shared/machine-hoist-rules.ts';
import { canConnect, makeConnection } from '../shared/machine-wires.ts';

const bound = (v: number) => Math.max(-WORLD, Math.min(WORLD, v));

export function place(s: EditorState, x: number, y: number) {
  if (!s.placement || s.running || !s.connected || !canAddPart(s.design.parts, s.level, s.placement)) return;
  const part = {
    id: crypto.randomUUID(),
    kind: s.placement,
    ...snapPoint({ x, y }, s.gridStep),
    a: defaultOrientation(s.placement),
  };
  if (s.send({ t: 'put', part })) s.selected = part.id;
}
export function connectPart(s: EditorState, id: string, targetPort?: Link['targetPort']) {
  if (!id || s.running || !s.connected || s.member?.role === 'viewer') return;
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
      s.send({ t: 'link', from: s.firstLink, to: id, targetPort: link.targetPort });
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
export function nudge(s: EditorState, x: number, y: number) {
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && !s.running)
    s.send({ t: 'edit', base: p, part: { ...p, x: bound(p.x + x), y: bound(p.y + y) } });
}

export function rotate(s: EditorState, direction: number) {
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && !s.running)
    s.send({ t: 'edit', base: p, part: { ...p, a: p.a + direction * ROTATION_STEP } });
}
export function remove(s: EditorState) {
  if (s.selected && !locked(s.selected) && !s.running) s.send({ t: 'delete', id: s.selected });
}
export function duplicate(s: EditorState) {
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && !s.running && canAddPart(s.design.parts, s.level, p.kind)) {
    const part = { ...p, id: crypto.randomUUID(), x: p.x + 24, y: p.y + 24 };
    if (s.send({ t: 'put', part })) s.selected = part.id;
  }
}

export function chooseLevel(s: EditorState, next: number) {
  if (!isLevel(next) || next === s.level || s.member?.role === 'viewer') return;
  if (!s.connected || !confirm('Start a new mission? This replaces the shared blueprint for everyone.')) return;
  s.send({ t: 'level', level: next });
}
