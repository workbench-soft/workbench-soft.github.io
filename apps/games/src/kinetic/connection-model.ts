import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { PARTS } from '../shared/machine.ts';
import { canConnect, makeConnection } from '../shared/machine-wires.ts';
import { hasInvalidHoist, isHoistType } from '../shared/machine-hoist-rules.ts';
import { validRopePose } from '../shared/machine-rope-rules.ts';
import { ropeBudget, wireBudget, transmissionBudget, weldBudget } from '../shared/machine-inventory.ts';
import { isTransmission, validSpacing } from '../shared/machine-transmission-rules.ts';
import type { EditorState } from './state.ts';

type ConnectionState = Pick<
  EditorState,
  'design' | 'selected' | 'firstLink' | 'connected' | 'running' | 'level' | 'member'
>;

export function connectionModel(s: ConnectionState) {
  const p = s.design.parts.find((part) => part.id === s.selected);
  const first = s.design.parts.find((part) => part.id === s.firstLink);
  const enabled = s.connected && !s.running && s.member?.role !== 'viewer';
  const available = canConnect(s.design.links, s.level);
  const compatible =
    !!p && (!first || p.id === first.id || !!makeConnection(first, p, s.design.links, s.level, 'preview'));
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
    canConnect: enabled && compatible && (available || (!!first && p?.id === first.id)),
    canDisconnect: enabled && !!p && s.design.links.some((l) => l.from === p.id || l.to === p.id),
    label: first ? (p?.id === first.id ? 'Cancel connection' : 'Connect to first part') : 'Connect selected part',
    first: first ? 'First: ' + PARTS[first.kind].name + '. Choose a compatible second part.' : '',
    wires: s.design.links.filter((l) => l.type === 'wire').length + ' / ' + wireBudget(s.level),
    welds: s.design.links.filter((l) => l.type === 'weld').length + ' / ' + weldBudget(s.level),
    drives: transmissions.length + ' / ' + transmissionBudget(s.level),
    ropes: s.design.links.filter((l) => l.type === 'rope' || isHoistType(l.type)).length + ' / ' + ropeBudget(s.level),
    runIssue: mechanicalRunIssue(s.design, s.level),
    invalidHoist: hasInvalidHoist(s.design.parts, s.design.links),
    invalidRope,
    invalid,
  };
}

export type ConnectionModel = ReturnType<typeof connectionModel>;
