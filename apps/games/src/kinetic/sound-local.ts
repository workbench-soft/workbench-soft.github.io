import { activeSignals } from '../shared/machine-signals.ts';
import { drainImpact } from '../shared/machine-impacts.ts';
import { machineSoundFrame } from '../shared/machine-sound-frame.ts';
import type { EditorState } from './state.ts';
import type { LocalRun } from './local-run.ts';
import type { LocalDraft } from './local-draft-record.ts';

type RunState = Pick<EditorState, 'sound' | 'connected' | 'phase' | 'won' | 'signals'>;
type DraftState = Pick<EditorState, 'sound' | 'connected' | 'phase' | 'level' | 'revision'>;

export function applyLocalRunSound(s: RunState, run: Pick<LocalRun, 'phase' | 'live'>) {
  const signals = activeSignals(run.live);
  const changed = signals.length !== s.signals.size || signals.some((id) => !s.signals.has(id));
  s.sound.sync(s.connected, run.phase === 'running');
  if (run.phase === 'victory' && !s.won && s.phase === 'running') s.sound.victory();
  s.sound.frame(machineSoundFrame(run.live), drainImpact(run.live), changed);
  return signals;
}

export function applyLocalDraftSound(s: DraftState, draft: LocalDraft) {
  s.sound.sync(s.connected, false);
  if (s.phase === 'edit' && s.level === draft.backup.level && s.revision && draft.revision > s.revision.rev)
    s.sound.effect('click');
}
