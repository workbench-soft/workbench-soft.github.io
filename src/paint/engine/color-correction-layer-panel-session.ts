import type { ColorCorrectionPanelSession } from '../ui/color-correction-panel-types';
import type { AdvancedCorrectionSettings } from './color-correction-advanced-types';
import type { captureCorrectionTarget } from '../editor/color-correction-capture';
import { attachLayerFullScopeSession } from './color-correction-scope-sessions.js';

type Target = Awaited<ReturnType<typeof captureCorrectionTarget>>;
type Actions = {
  apply: (target: Target, settings: AdvancedCorrectionSettings, enabled: boolean) => Promise<void>;
  remove: (target: Target) => Promise<void>;
  reorder: (target: Target, direction: -1 | 1) => Promise<void>;
  bake: (target: Target) => Promise<void>;
};

export function createLayerCorrectionPanelSession(
  target: Target,
  locale: string,
  actions: Actions,
): ColorCorrectionPanelSession {
  let closed = false;
  let applying = false;
  const assertOpen = () => {
    if (closed) throw new Error('Correction session closed.');
    target.assertCurrent();
  };
  async function commit(action: (current: Target) => Promise<void>) {
    if (closed || applying) throw new Error('Correction session closed.');
    applying = true;
    try {
      await action({ ...target, assertCurrent: assertOpen });
      closed = true;
    } finally {
      applying = false;
    }
  }
  const session: ColorCorrectionPanelSession = {
    target: target.layer.name,
    targetKind: target.targetKind,
    index: target.index,
    count: target.count,
    mode: target.mode,
    forceDirty: target.forceDirty,
    preview: target.preview,
    initial: target.initial,
    enabled: target.enabled,
    locale,
    apply: (settings, enabled) => commit((current) => actions.apply(current, settings, enabled)),
    remove: () => commit(actions.remove),
    reorder: (direction) => commit((current) => actions.reorder(current, direction)),
    ...(target.count && !target.sharedCorrection ? { bake: () => commit(actions.bake) } : {}),
    cancel() {
      closed = true;
    },
  };
  return attachLayerFullScopeSession(session, target);
}
