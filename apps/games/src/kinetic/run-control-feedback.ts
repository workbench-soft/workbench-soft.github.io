import { fill } from './i18n/define.ts';
import { runTextCopy } from './run-text-copy.ts';
import type { DurableOperation } from './run-outbox-command.ts';

export function runSuccessMessage(operation: DurableOperation, tick: number) {
  const copy = runTextCopy();
  if (operation.t === 'play') return copy.played;
  if (operation.t === 'pause') return copy.paused;
  if (operation.t === 'reset') return copy.reset;
  if (operation.t === 'level') return copy.level;
  return operation.t === 'step' ? fill(copy.step, { tick }) : fill(copy.speed, { speed: operation.speed });
}
