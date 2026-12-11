import type { EditorState } from './state.ts';
import type { LocalSimulationContext } from './local-simulation-context.ts';
import { inspectPart } from '../shared/machine-inspection.ts';
import { inspectionState } from './inspection-state.ts';
import { runClient } from './run-control-state.ts';
import { deliverLocalInspection, type LocalInspection } from './inspection-local-delivery.ts';
import { inspectionCopy } from './inspection-copy.ts';
import { replayCaptureText } from './replay-launcher-copy.ts';

const contexts = new WeakMap<EditorState, LocalInspection>();
export const hasLocalInspection = (s: EditorState) => contexts.has(s);
export function registerLocalInspection(context: LocalSimulationContext) {
  const entry: LocalInspection = { context, next: 0 };
  contexts.set(context.state, entry);
  inspectionState(context.state).supported = true;
  return () => {
    clearTimeout(entry.timer);
    if (contexts.get(context.state) === entry) contexts.delete(context.state);
  };
}
export function refreshLocalInspection(s: EditorState, force = false) {
  const entry = contexts.get(s),
    state = inspectionState(s),
    view = runClient(s).view;
  if (
    !entry ||
    !state.enabled ||
    !state.requestId ||
    !state.partId ||
    !view ||
    entry.context.busy ||
    !entry.context.run ||
    document.visibilityState === 'hidden'
  )
    return;
  if (!force && Date.now() < entry.next) return;
  deliverLocalInspection(entry, {
    t: 'inspection',
    v: 1,
    requestId: state.requestId,
    rev: s.revision?.rev ?? entry.context.run.draft.revision,
    runControl: { ...view },
    observation: inspectPart(entry.context.run.live, state.partId) ?? null,
  });
}
export async function captureLocalReplay(s: EditorState) {
  const entry = contexts.get(s),
    context = entry?.context,
    run = context?.run;
  if (!context || !run || context.busy || context.unavailable) throw Error(replayCaptureText.saving);
  if (run.phase === 'running') throw Error(replayCaptureText.pause);
  const checkpoint = context.persisted?.checkpoint;
  if (!checkpoint || checkpoint.tick < 1) throw Error(replayCaptureText.run);
  const generation = context.generation,
    controlRev = run.controlRev;
  const { createReplayDocument } = await import('../shared/machine-replay-document.ts');
  const replay = await createReplayDocument(
    {
      schemaVersion: 1,
      design: run.draft.backup.design,
      level: run.draft.backup.level,
      rev: run.draft.revision,
      won: run.phase === 'victory',
    },
    checkpoint,
    run.draft.backup.name,
  );
  if (
    context.generation !== generation ||
    context.run !== run ||
    run.controlRev !== controlRev ||
    context.busy ||
    context.unavailable ||
    context.persisted?.checkpoint !== checkpoint
  )
    throw Error(inspectionCopy().changed);
  return replay;
}
