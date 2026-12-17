import { missionResetCopy } from '../../kinetic/mission-reset-copy.ts';

export function MissionResetButton({ enabled, onReset }: { enabled: boolean; onReset: () => void }) {
  const t = missionResetCopy();
  return (
    <button
      id="reset-mission"
      class="mission-reset"
      type="button"
      lang={t.lang}
      aria-disabled={!enabled}
      title={enabled ? t.label : t.waiting}
      onClick={() => {
        if (enabled && window.confirm(t.confirm)) onReset();
      }}
    >
      {t.label}
    </button>
  );
}
