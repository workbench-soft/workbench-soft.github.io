export type SoundEngineState = 'running' | 'suspended' | 'interrupted' | 'closed' | 'failed';

export function readEngineState(context: AudioContext): SoundEngineState {
  const state: string = context.state;
  return state === 'running' || state === 'suspended' || state === 'closed' ? state : 'interrupted';
}

export function observeEngineState(context: AudioContext, changed: () => void) {
  context.addEventListener('statechange', changed);
  return () => context.removeEventListener('statechange', changed);
}
