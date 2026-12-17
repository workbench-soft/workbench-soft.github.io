import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { SIGNAL_FAN_OUT, hasSignalOutput } from '../shared/machine-ports.ts';
import { canConnect } from '../shared/machine-wires.ts';
import { hasInvalidHoist, isHoistType } from '../shared/machine-hoist-rules.ts';
import { validRopePose } from '../shared/machine-rope-rules.ts';
import { hoseBudget, ropeBudget, wireBudget, transmissionBudget, weldBudget } from '../shared/machine-inventory.ts';
import { isTransmission, validSpacing } from '../shared/machine-transmission-rules.ts';
import { cachedOverlaps } from './overlap-overlay.ts';
import type { SaveStatus } from './save-status.ts';
import { portUnavailable, type ConnectionState } from './port-authoring-availability.ts';
import { portAuthoringModel } from './port-authoring-model.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { selectedPort, sourcePort } from './port-authoring-state.ts';
import { localRunIssue } from './terrain-reason.ts';
import { connectionCopy } from './connection-copy.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';

export function connectionModel(s: ConnectionState, status?: SaveStatus) {
  const p = s.design.parts.find((part) => part.id === s.selected);
  const first = s.design.parts.find((part) => part.id === s.firstLink);
  const t = connectionCopy();
  const unavailable = portUnavailable(s, status),
    enabled = !unavailable;
  const available = canConnect(s.design.links, s.level);
  const compatible =
    !!p &&
    (!first || p.id === first.id || !!portCandidate(s.design, s.level, first.id, p.id, sourcePort(s), selectedPort(s)));
  const namedPorts =
    first && p && enabled && p.kind === 'setResetLatch'
      ? (['set', 'reset'] as const).filter(
          (port) => !!portCandidate(s.design, s.level, first.id, p.id, sourcePort(s), port, port),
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
    return !a || !b || !validSpacing(a, b, s.design.space);
  });
  const invalidRope = s.design.links.some((link) => {
    if (link.type !== 'rope') return false;
    const a = parts.get(link.from);
    const b = parts.get(link.to);
    return !a || !b || !validRopePose(a, b, link.length);
  });
  return {
    ports: portAuthoringModel(s, unavailable || (!available ? t.allowancesRemove : '')),
    namedPorts,
    hasNamedPorts: p?.kind === 'setResetLatch',
    outputs,
    canConnect: enabled && compatible && (available || (!!first && p?.id === first.id)),
    canDisconnect: enabled && !!p && s.design.links.some((l) => l.from === p.id || l.to === p.id),
    label: first ? (p?.id === first.id ? t.cancelLabel : t.connectFirst) : t.connectSelected,
    first: first ? fill(t.first, { part: partName(first.kind) }) : '',
    wires: s.design.links.filter((l) => l.type === 'wire').length + ' / ' + wireBudget(s.level),
    hoses: s.design.links.filter((l) => l.type === 'hose').length + ' / ' + hoseBudget(s.level),
    welds: s.design.links.filter((l) => l.type === 'weld').length + ' / ' + weldBudget(s.level),
    drives: transmissions.length + ' / ' + transmissionBudget(s.level),
    ropes: s.design.links.filter((l) => l.type === 'rope' || isHoistType(l.type)).length + ' / ' + ropeBudget(s.level),
    runIssue: localRunIssue(mechanicalRunIssue(s.design, s.level), s.level),
    overlapCount: s.running ? 0 : cachedOverlaps(s.design).length,
    invalidHoist: hasInvalidHoist(s.design.parts, s.design.links),
    invalidRope,
    invalid,
  };
}

export type ConnectionModel = ReturnType<typeof connectionModel>;
