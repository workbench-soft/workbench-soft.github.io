import { useEffect, useMemo, useState } from 'react';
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
  const [comparison, setComparison] = useState({ settings: baseline, enabled: initialEnabled });
  const [locked, setLocked] = useState<ReadonlySet<CorrectionKey>>(() => new Set());
  const [auto, setAuto] = useState<{ changes: DetailedCorrectionChange[]; reasons: AutoReason[] } | null>(null);
  const job = useCorrectionAuto();
  const changes = useMemo(() => detailedCorrectionChanges(baseline, settings), [baseline, settings]);

  function edit(next: AdvancedCorrectionSettings) {
    job.cancel();
    setSettings(upgradeCorrection(next));
  }
  const [mode, setMode] = useState(baseline.advanced.photo?.mode ?? (session.count ? -1 : 1));
  function runAuto(opening = false, selected = mode) {
    if (job.cancel()) return;
    const activeSettings = settings.strength === 0 ? { ...settings, strength: 100 } : settings;
    job.run({ source, mode: selected, settings: activeSettings, locked: [...locked] }, (result) => {
      setMode(selected);
      if (!opening) setComparison({ settings, enabled: true });
      setSettings(result.proposed);
      setAuto({ changes: detailedCorrectionChanges(settings, result.proposed), reasons: result.reasons });
    });
  }
  // Each captured session mounts a new panel. Keep saved and duplicated recipes intact.
  useEffect(() => {
    if (session.count === 0 && session.mode === 'edit') runAuto(true);
  }, []);
  return {
    source,
    settings,
    enabled: true,
    comparison,
    dirty: changes.length > 0 || session.forceDirty,
    canApply: changes.length > 0 || session.forceDirty || !initialEnabled,
    changes,
    locked,
    auto,
    autoBusy: job.status === 'running',
    autoCancelled: job.status === 'cancelled',
    autoError: job.status === 'error',
    cancelAuto: job.cancel,
    edit,
    mode,
    selectMode: (next: number) => runAuto(true, next),
    runAuto: () => runAuto(),
    reset() {
      job.clear();
      setMode(-1);
      setComparison({ settings, enabled: true });
      setSettings(defaultAdvancedCorrection());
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
