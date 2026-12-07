import type { StarterExample } from './starter-examples.ts';
import type { transportModel } from './transport-model.ts';

export type StarterChoice = StarterExample | 'blank';
type Transport = Pick<ReturnType<typeof transportModel>, 'play' | 'phase'> & { blockedReason?: string };

export function starterHintModel(example: StarterChoice, transport: Transport, editReason: string) {
  const blank = example === 'blank';
  const ready = blank ? !editReason : transport.play;
  return {
    blank,
    ready,
    reason: ready ? '' : blank ? editReason : (transport.blockedReason ?? ''),
    finished: !blank && transport.phase === 'running',
  };
}

export type StarterHintModel = ReturnType<typeof starterHintModel>;
