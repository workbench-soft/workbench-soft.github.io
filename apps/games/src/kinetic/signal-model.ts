import { PARTS } from '../shared/machine.ts';
import { isStatefulSignal } from '../shared/machine-stateful-kinds.ts';
import type { EditorState } from './state.ts';
import { pneumaticStatus } from './pneumatic-inspector.ts';

export function signalStatus(s: Pick<EditorState, 'design' | 'selected' | 'signals'>): string | null {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const signal = part && PARTS[part.kind].signal;
  const air = part && pneumaticStatus(part, s.design, s.signals);
  if (air) return air;
  if (!part || !signal) return null;
  const active = s.signals.has(part.id);
  if (signal === 'button') return active ? 'Button: pulse HIGH' : 'Button: LOW · press during Run or Pause';
  if (signal === 'manual') return 'Switch: ' + (part.switchOn ? 'ON' : 'OFF') + ' · initial state';
  if (PARTS[part.kind].sensorMode === 'momentary') return active ? 'Signal: contact active' : 'Signal: no contact';
  const spec = PARTS[part.kind];
  if (spec.sensorMode === 'pressure') return 'Signal: load ' + (active ? '≥ ' : 'below ') + spec.sensorMass + ' kg';
  if (spec.rockAngle !== undefined) return active ? 'Signal: rocker tipped' : 'Signal: rocker at rest';
  if (PARTS[part.kind].sensorMode === 'limit') return active ? 'Signal: limit pressed' : 'Signal: limit released';
  const inputs = s.design.links.filter((link) => link.type === 'wire' && link.to === part.id);
  const count = inputs.filter((link) => s.signals.has(link.from)).length;
  if (part.kind === 'reversibleWinch')
    return 'Winch: ' + (!inputs.length ? 'disconnected · spool held' : active ? 'reeling in' : 'paying out');
  if (signal === 'setReset') {
    const states = (['set', 'reset'] as const).map((role) => {
      const link = inputs.find((item) => item.targetPort === role);
      return role.toUpperCase() + ': ' + (!link ? 'disconnected' : s.signals.has(link.from) ? 'high' : 'low');
    });
    return (active ? 'Output on' : 'Output off') + ' · ' + states.join(' · ');
  }
  if (signal === 'register')
    return 'Signal: ' + (!inputs.length ? 'connect input' : (active ? 'output on' : 'output off') + ' · previous tick');
  if (signal === 'sensor') return active ? 'Signal: beam latched' : 'Signal: waiting for beam crossing';
  if (PARTS[part.kind].releaseLatch)
    return 'Release input: ' + (active ? 'HIGH' : 'LOW') + ' · gate remains released until Reset';
  if (signal === 'actuator')
    return 'Signal: ' + (!inputs.length ? 'disconnected · connect a source' : active ? 'powered' : 'input low');
  if (isStatefulSignal(signal)) {
    const state = active ? 'output on' : 'output off';
    if (signal === 'clock') return 'Signal: ' + state + ' · 1 Hz';
    return 'Signal: ' + (inputs.length ? state + (count ? ' · input on' : ' · input off') : 'connect input');
  }
  if (signal === 'timer') {
    const duration = Math.round(((part.delayTicks ?? PARTS[part.kind].timerTicks ?? 21) / 60) * 1000) / 1000;
    const state = !inputs.length ? 'connect input' : active ? 'output on' : count ? 'timing' : 'input off';
    return 'Signal: ' + state + ' · ' + duration + ' s';
  }
  if (signal === 'xor' || signal === 'nand' || signal === 'nor') {
    const progress = inputs.length < 2 ? 'connect two inputs' : count + ' / 2 inputs active';
    return (active ? 'Signal: active' : 'Signal: waiting') + ' · ' + progress;
  }
  const progress =
    signal === 'and'
      ? inputs.length < 2
        ? ' · connect two inputs'
        : ' · ' + count + ' / 2 inputs active'
      : signal === 'or'
        ? ' · ' + count + ' / ' + inputs.length + ' inputs active'
        : signal === 'not'
          ? inputs.length
            ? count
              ? ' · input on'
              : ' · input off'
            : ' · connect one input'
          : '';
  return (active ? 'Signal: active' : 'Signal: waiting') + progress;
}
