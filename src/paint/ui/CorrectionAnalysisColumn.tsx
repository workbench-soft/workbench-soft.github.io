import type { CorrectionCopy } from './color-correction-copy';
import type { useColorCorrectionPanel } from './use-color-correction-panel';
import { CorrectionPreview } from './CorrectionPreview';
import { CorrectionWhiteBalance } from './CorrectionWhiteBalance';
import { CorrectionScopes } from './CorrectionScopes';
import { scopeCopy } from './color-correction-scope-copy';

export function CorrectionAnalysisColumn({
  model,
  copy,
  locale,
}: {
  model: ReturnType<typeof useColorCorrectionPanel>;
  copy: CorrectionCopy;
  locale?: string;
}) {
  const labels = scopeCopy(locale);
  return (
    <div style={{ display: 'grid', gap: 10, minWidth: 0, alignContent: 'start' }}>
      <CorrectionPreview
        source={model.source}
        settings={model.settings}
        enabled={model.enabled}
        comparison={model.comparison}
        copy={copy}
      />
      <CorrectionWhiteBalance
        source={model.source}
        settings={model.settings}
        copy={copy}
        labels={labels}
        apply={(temperature, tint) => {
          model.edit({ ...model.settings, values: { ...model.settings.values, temperature, tint } });
          model.setEnabled(true);
        }}
      />
      <CorrectionScopes
        source={model.source}
        current={{ settings: model.settings, enabled: model.enabled }}
        comparison={model.comparison}
        copy={copy}
        labels={labels}
        locale={locale}
      />
    </div>
  );
}
