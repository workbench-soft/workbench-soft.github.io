import { useMemo, useState } from 'react';
import type { CorrectionKey } from '../engine/color-correction-schema';
import type { AutoReason } from '../engine/color-correction-auto';
import type { DetailedCorrectionChange } from '../engine/color-correction-detailed-changes';
import { detailedCorrectionChanges } from '../engine/color-correction-detailed-changes';
import { defaultAdvancedCorrection, upgradeCorrection } from '../engine/color-correction-recipe';
import type { ColorCorrectionPanelSession } from './color-correction-panel-types';
import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import { autoPanelCorrection, snapshotCorrectionPreview } from './color-correction-panel-model';

export function useColorCorrectionPanel(session: ColorCorrectionPanelSession) {
  const [baseline] = useState(() => upgradeCorrection(session.initial));
  const [source] = useState(() => snapshotCorrectionPreview(session.preview));
  const [settings, setSettings] = useState(baseline);
  const initialEnabled = session.enabled ?? true;
  const [enabled, setEnabled] = useState(initialEnabled);
  const [comparison, setComparison] = useState({ settings: baseline, enabled: initialEnabled });
  const [locked, setLocked] = useState<ReadonlySet<CorrectionKey>>(() => new Set());
  const [auto, setAuto] = useState<{ changes: DetailedCorrectionChange[]; reasons: AutoReason[] } | null>(null);
  const [autoError, setAutoError] = useState(false);
  const changes = useMemo(() => detailedCorrectionChanges(baseline, settings), [baseline, settings]);

  function edit(next: AdvancedCorrectionSettings) {
    setSettings(upgradeCorrection(next));
  }
  function runAuto() {
    try {
      const result = autoPanelCorrection(source, settings, locked);
      setComparison({ settings, enabled });
      setSettings(result.proposed);
      setEnabled(true);
      setAuto({ changes: result.changes, reasons: result.reasons });
      setAutoError(false);
    } catch {
      setAutoError(true);
    }
  }
  return {
    source,
    settings,
    enabled,
    setEnabled,
    comparison,
    dirty: changes.length > 0 || enabled !== initialEnabled,
    changes,
    locked,
    auto,
    autoError,
    edit,
    runAuto,
    reset() {
      setComparison({ settings, enabled });
      setSettings(defaultAdvancedCorrection());
      setEnabled(true);
      setAuto(null);
      setAutoError(false);
    },
    setLock(key: CorrectionKey, value: boolean) {
      setLocked((previous) => {
        const next = new Set(previous);
        if (value) next.add(key);
        else next.delete(key);
        return next;
      });
    },
  };
}
