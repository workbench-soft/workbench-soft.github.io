import { useEffect, useRef, useState } from 'react';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { ScopeResult, ScopeView } from './color-correction-scope-job';
import { createScopeRunner } from './color-correction-scope-runner';

export function useCorrectionScopes(source: ColorScopeInput, view: ScopeView) {
  const runner = useRef<ReturnType<typeof createScopeRunner> | null>(null);
  const [state, setState] = useState<{ source: ColorScopeInput; view: ScopeView; result: ScopeResult | null }>();
  useEffect(() => {
    const current = createScopeRunner(source, (received, result) => setState({ source, view: received, result }));
    runner.current = current;
    return () => {
      current.dispose();
      runner.current = null;
    };
  }, [source]);
  useEffect(() => {
    const timer = setTimeout(() => runner.current?.request(view), 60);
    return () => clearTimeout(timer);
  }, [source, view]);
  return state?.source === source && state.view === view ? state.result : undefined;
}
