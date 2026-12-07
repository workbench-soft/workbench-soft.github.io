import { useEffect, useState } from 'react';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { CorrectionCopy } from './color-correction-copy';
import type { ScopeCopy } from './color-correction-scope-copy';
import type { ScopeResult, ScopeView } from './color-correction-scope-job';
import { startFullScopeRequest, type FullScopeSource } from './color-correction-full-scope-request';
import { useCorrectionScopes } from './use-color-correction-scopes';
import { CorrectionScopeResults } from './CorrectionScopeResults';

type Props = {
  view: ScopeView;
  copy: CorrectionCopy;
  labels: ScopeCopy;
  locale?: string;
};

function MeasurementResult({
  result,
  copy,
  labels,
  locale,
  measuring,
  unavailable,
}: Omit<Props, 'view'> & {
  result: ScopeResult | null | undefined;
  measuring: string;
  unavailable: string;
}) {
  if (result === undefined) return <p role="status">{measuring}</p>;
  if (result === null) return <p role="alert">{unavailable}</p>;
  return <CorrectionScopeResults result={result} copy={copy} labels={labels} locale={locale} />;
}

export function LiveScopeMeasurement({ source, view, ...props }: Props & { source: ColorScopeInput }) {
  const result = useCorrectionScopes(source, view);
  return (
    <MeasurementResult
      {...props}
      result={result}
      measuring={props.labels.measuring}
      unavailable={props.labels.unavailable}
    />
  );
}

export function FullScopeMeasurement({ source, view, ...props }: Props & { source: FullScopeSource }) {
  const [result, setResult] = useState<ScopeResult | null>();
  useEffect(() => startFullScopeRequest(source, view, setResult), [source, view]);
  const labels = { ...props.labels, clippingDetected: props.labels.fullClippingDetected };
  return (
    <MeasurementResult
      {...props}
      labels={labels}
      result={result}
      measuring={labels.fullMeasuring}
      unavailable={labels.fullUnavailable}
    />
  );
}
