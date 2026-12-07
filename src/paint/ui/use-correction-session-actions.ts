import { useRef, useState } from 'react';
import type { ColorCorrectionPanelSession } from './color-correction-panel-types';
import type { useColorCorrectionPanel } from './use-color-correction-panel';

type Model = ReturnType<typeof useColorCorrectionPanel>;

export function useCorrectionSessionActions(session: ColorCorrectionPanelSession, model: Model, onClose: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const pending = useRef(false);

  async function perform(action: () => void | Promise<void>) {
    if (pending.current || model.autoBusy) return;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await action();
      onClose();
    } catch {
      pending.current = false;
      setBusy(false);
      setError(true);
    }
  }

  return {
    busy,
    error,
    pending,
    cancel() {
      if (pending.current) return;
      model.cancelAuto();
      session.cancel();
      onClose();
    },
    apply() {
      return perform(() => session.apply(model.settings, model.enabled));
    },
    bake() {
      if (session.bake && !model.dirty) return perform(session.bake);
    },
    remove() {
      return perform(session.remove);
    },
    reorder(direction: -1 | 1) {
      return perform(() => session.reorder(direction));
    },
  };
}
