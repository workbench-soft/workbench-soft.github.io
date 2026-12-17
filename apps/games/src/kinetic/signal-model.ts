import { PARTS } from '../shared/machine.ts';
import { isStatefulSignal } from '../shared/machine-stateful-kinds.ts';
import type { EditorState } from './state.ts';
import { pneumaticStatus } from './pneumatic-inspector.ts';
import { fill } from './i18n/define.ts';
import { signalStatusCopy } from './signal-status-copy.ts';

export function signalStatus(s: Pick<EditorState, 'design' | 'selected' | 'signals'>): string | null {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const signal = part && PARTS[part.kind].signal;
  const air = part && pneumaticStatus(part, s.design, s.signals);
  if (air) return air;
  if (!part || !signal) return null;
  const t = signalStatusCopy();
  const say = (state: string) => fill(t.signal, { state });
  const active = s.signals.has(part.id);
  if (signal === 'button') return active ? t.buttonHigh : t.buttonLow;
  if (signal === 'manual') return fill(t.switch, { state: part.switchOn ? t.on : t.off });
  if (PARTS[part.kind].sensorMode === 'momentary') return say(active ? t.contact : t.noContact);
  const spec = PARTS[part.kind];
  if (spec.sensorMode === 'pressure')
    return say(fill(active ? t.loadAbove : t.loadBelow, { mass: spec.sensorMass ?? 0 }));
  if (spec.rockAngle !== undefined) return say(active ? t.tipped : t.rest);
  if (spec.runner?.mode === 'generator') return say(active ? t.high : t.low);
  if (PARTS[part.kind].sensorMode === 'limit') return say(active ? t.pressed : t.released);
  const inputs = s.design.links.filter((link) => link.type === 'wire' && link.to === part.id);
  const count = inputs.filter((link) => s.signals.has(link.from)).length;
  if (part.kind === 'reversibleWinch')
    return fill(t.winch, { state: !inputs.length ? t.spoolHeld : active ? t.reelIn : t.payOut });
  if (signal === 'setReset') {
    const states = (['set', 'reset'] as const).map((role) => {
      const link = inputs.find((item) => item.targetPort === role);
      const state = !link ? t.disconnected : s.signals.has(link.from) ? t.high : t.low;
      return t[role] + ': ' + state;
    });
    return (active ? t.outputOnTitle : t.outputOffTitle) + ' · ' + states.join(' · ');
  }
  if (signal === 'register')
    return say(!inputs.length ? t.connectInput : (active ? t.outputOn : t.outputOff) + ' · ' + t.previousTick);
  if (signal === 'sensor') return say(active ? t.beamLatched : t.waitingBeam);
  if (PARTS[part.kind].releaseLatch) return fill(t.release, { level: active ? 'HIGH' : 'LOW' });
  if (signal === 'actuator') return say(!inputs.length ? t.connectSource : active ? t.powered : t.inputLow);
  if (isStatefulSignal(signal)) {
    const state = active ? t.outputOn : t.outputOff;
    if (signal === 'clock') return say(state + ' · 1 Hz');
    return say(inputs.length ? state + ' · ' + (count ? t.inputOn : t.inputOff) : t.connectInput);
  }
  if (signal === 'timer') {
    const duration = Math.round(((part.delayTicks ?? PARTS[part.kind].timerTicks ?? 21) / 60) * 1000) / 1000;
    const state = !inputs.length ? t.connectInput : active ? t.outputOn : count ? t.timing : t.inputOff;
    return say(state + ' · ' + fill(t.seconds, { n: duration }));
  }
  const inputsActive = (total: number) => fill(t.inputsActive, { count, total });
  if (signal === 'xor' || signal === 'nand' || signal === 'nor') {
    const progress = inputs.length < 2 ? t.connectTwo : inputsActive(2);
    return say((active ? t.active : t.waiting) + ' · ' + progress);
  }
  const progress =
    signal === 'and'
      ? inputs.length < 2
        ? t.connectTwo
        : inputsActive(2)
      : signal === 'or'
        ? inputsActive(inputs.length)
        : signal === 'not'
          ? inputs.length
            ? count
              ? t.inputOn
              : t.inputOff
            : t.connectOne
          : '';
  return say((active ? t.active : t.waiting) + (progress ? ' · ' + progress : ''));
}
