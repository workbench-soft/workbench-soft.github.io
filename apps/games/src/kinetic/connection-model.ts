import { canEditScene } from './scene-edit-guard.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { SIGNAL_FAN_OUT, hasSignalOutput } from '../shared/machine-ports.ts';
import { PARTS } from '../shared/machine.ts';
import { canConnect, makeConnection } from '../shared/machine-wires.ts';
import { hasInvalidHoist, isHoistType } from '../shared/machine-hoist-rules.ts';
import { validRopePose } from '../shared/machine-rope-rules.ts';
import { hoseBudget, ropeBudget, wireBudget, transmissionBudget, weldBudget } from '../shared/machine-inventory.ts';
import { isTransmission, validSpacing } from '../shared/machine-transmission-rules.ts';
import { cachedOverlaps } from './overlap-overlay.ts';
import type { EditorState } from './state.ts';
import { selectionCount } from './selection-state.ts';

type ConnectionState = Pick<
  EditorState,
  'design' | 'selected' | 'firstLink' | 'connected' | 'running' | 'level' | 'member'
> &
  Partial<Pick<EditorState, 'phase'>> & { selectedIds?: Set<string> };

export function connectionModel(s: ConnectionState) {
  const p = s.design.parts.find((part) => part.id === s.selected);
  const first = s.design.parts.find((part) => part.id === s.firstLink);
  const enabled = canEditScene(s) && selectionCount(s) <= 1;
  const available = canConnect(s.design.links, s.level);
  const compatible =
    !!p &&
    (!first || p.id === first.id || !!makeConnection(first, p, s.design.links, s.level, 'preview', s.design.parts));
  const namedPorts =
    first && p && enabled && p.kind === 'setResetLatch'
      ? (['set', 'reset'] as const).filter(
          (port) => !!makeConnection(first, p, s.design.links, s.level, 'preview', s.design.parts, port),
        )
      : [];
  const outputs =
    p && hasSignalOutput(p.kind)
      ? s.design.links.filter((link) => link.type === 'wire' && link.from === p.id).length + ' / ' + SIGNAL_FAN_OUT
      : '';
  const transmissions = s.design.links.filter(isTransmission);
  const parts = new Map(s.design.parts.map((part) => [part.id, part]));
  const invalid = transmissions.some((link) => {
    const a = parts.get(link.from);
    const b = parts.get(link.to);
    return !a || !b || !validSpacing(a, b);
  });
  const invalidRope = s.design.links.some((link) => {
    if (link.type !== 'rope') return false;
    const a = parts.get(link.from);
    const b = parts.get(link.to);
    return !a || !b || !validRopePose(a, b, link.length);
  });
  return {
    namedPorts,
    outputs,
    canConnect: enabled && compatible && (available || (!!first && p?.id === first.id)),
    canDisconnect: enabled && !!p && s.design.links.some((l) => l.from === p.id || l.to === p.id),
    label: first ? (p?.id === first.id ? 'Cancel connection' : 'Connect to first part') : 'Connect selected part',
    first: first ? 'First: ' + PARTS[first.kind].name + '. Choose a compatible second part.' : '',
    wires: s.design.links.filter((l) => l.type === 'wire').length + ' / ' + wireBudget(s.level),
    hoses: s.design.links.filter((l) => l.type === 'hose').length + ' / ' + hoseBudget(s.level),
    welds: s.design.links.filter((l) => l.type === 'weld').length + ' / ' + weldBudget(s.level),
    drives: transmissions.length + ' / ' + transmissionBudget(s.level),
    ropes: s.design.links.filter((l) => l.type === 'rope' || isHoistType(l.type)).length + ' / ' + ropeBudget(s.level),
    runIssue: mechanicalRunIssue(s.design, s.level),
    overlapCount: s.running ? 0 : cachedOverlaps(s.design).length,
    invalidHoist: hasInvalidHoist(s.design.parts, s.design.links),
    invalidRope,
    invalid,
  };
}

export type ConnectionModel = ReturnType<typeof connectionModel>;
