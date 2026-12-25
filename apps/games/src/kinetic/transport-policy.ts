import type { EditorState } from './state.ts';
import { modeRunBlock } from './mode-client.ts';
import { policyBlock } from './room-policy-state.ts';

type Transport = { play: boolean; pause: boolean; reset: boolean; blockedReason?: string };
type Run = { step: boolean; speed: boolean; stepReason: string; speedReason: string };

/** Disables run and reset controls the owner's room rules or the game mode reserve, with the reason. */
export function gatedTransport<T extends Transport>(s: EditorState, model: T): T {
  const mode = modeRunBlock(s),
    runBlock = policyBlock(s, 'run') ?? mode,
    resetBlock = policyBlock(s, 'reset') ?? mode;
  if (!runBlock && !resetBlock) return model;
  return {
    ...model,
    play: model.play && !runBlock,
    pause: model.pause && !runBlock,
    reset: model.reset && !resetBlock,
    blockedReason: model.blockedReason || runBlock || resetBlock,
  };
}

export function gatedRun<T extends Run>(s: EditorState, run: T): T {
  const block = policyBlock(s, 'run') ?? modeRunBlock(s);
  if (!block) return run;
  return { ...run, step: false, speed: false, stepReason: block, speedReason: block };
}
