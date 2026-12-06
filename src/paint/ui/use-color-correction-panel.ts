import { useMemo, useState } from 'react';
import type { CorrectionKey } from '../engine/color-correction-schema';
import type { AutoReason } from '../engine/color-correction-auto';
import type { DetailedCorrectionChange } from '../engine/color-correction-detailed-changes';
import { detailedCorrectionChanges } from '../engine/color-correction-detailed-changes';
import { defaultAdvancedCorrection, upgradeCorrection } from '../engine/color-correction-recipe';
import type { ColorCorrectionPanelSession } from './color-correction-panel-types';
import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import { snapshotCorrectionPreview } from './color-correction-panel-model';
import { useCorrectionAuto } from './use-color-correction-auto';

export function useColorCorrectionPanel(session: ColorCorrectionPanelSession) {
  const [baseline] = useState(() => upgradeCorrection(session.initial));
  const [source] = useState(() => snapshotCorrectionPreview(session.preview));
  const [settings, setSettings] = useState(baseline);
  const initialEnabled = session.enabled ?? true;
  const [enabled, setEnabledState] = useState(initialEnabled);
  const [comparison, setComparison] = useState({ settings: baseline, enabled: initialEnabled });
  const [locked, setLocked] = useState<ReadonlySet<CorrectionKey>>(() => new Set());
  const [auto, setAuto] = useState<{ changes: DetailedCorrectionChange[]; reasons: AutoReason[] } | null>(null);
  const job = useCorrectionAuto();
  const changes = useMemo(() => detailedCorrectionChanges(baseline, settings), [baseline, settings]);

  function edit(next: AdvancedCorrectionSettings) {
    job.cancel();
    setSettings(upgradeCorrection(next));
  }
  function runAuto() {
    if (job.cancel()) return;
    job.run({ source, settings, locked: [...locked] }, (result) => {
      setComparison({ settings, enabled });
      setSettings(result.proposed);
      setEnabledState(true);
      setAuto({ changes: result.changes, reasons: result.reasons });
    });
  }
  return {
    source,
    settings,
    enabled,
    setEnabled(value: boolean) {
      job.cancel();
      setEnabledState(value);
    },
    comparison,
    dirty: changes.length > 0 || enabled !== initialEnabled || session.forceDirty,
    changes,
    locked,
    auto,
    autoBusy: job.status === 'running',
    autoCancelled: job.status === 'cancelled',
    autoError: job.status === 'error',
    cancelAuto: job.cancel,
    edit,
    runAuto,
    reset() {
      job.clear();
      setComparison({ settings, enabled });
      setSettings(defaultAdvancedCorrection());
      setEnabledState(true);
      setAuto(null);
    },
    setLock(key: CorrectionKey, value: boolean) {
      job.cancel();
      setLocked((previous) => {
        const next = new Set(previous);
        if (value) next.add(key);
        else next.delete(key);
        return next;
      });
    },
  };
}
