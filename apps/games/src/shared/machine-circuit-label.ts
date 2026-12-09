import { isLogicGate } from './machine-logic-gates.ts';
import { isStatefulSignal } from './machine-stateful-kinds.ts';

export function circuitLabel(signal: string | undefined, count = 3): string | undefined {
  if (signal === 'setReset') return 'SR';
  if (signal === 'register') return 'DLY';
  if (signal === 'manual') return 'SW';
  if (signal === 'button') return 'BTN';
  if (isLogicGate(signal)) return signal.toUpperCase();
  if (!isStatefulSignal(signal)) return;
  return { clock: 'CLK', edge: 'EDGE', pulse: 'PULSE', toggle: 'T', counter: 'CNT ' + count, debounce: 'DB' }[signal];
}
