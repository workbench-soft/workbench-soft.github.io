import type { ScopeResult, ScopeView } from './color-correction-scope-job';
import { admitScopeResult } from './color-correction-worker-replies';

export type FullScopeSource = {
  width: number;
  height: number;
  measure: (view: ScopeView, signal: AbortSignal) => Promise<ScopeResult>;
};

export function fullScopeAvailable(source: FullScopeSource | undefined): source is FullScopeSource {
  return (
    !!source &&
    Number.isSafeInteger(source.width) &&
    Number.isSafeInteger(source.height) &&
    source.width > 0 &&
    source.height > 0 &&
    source.width <= 8192 &&
    source.height <= 8192 &&
    source.width * source.height <= 8_000_000 &&
    typeof source.measure === 'function'
  );
}

// The session owns source revision checks; this request owns the UI lifetime.
export function startFullScopeRequest(
  source: FullScopeSource,
  view: ScopeView,
  publish: (result: ScopeResult | null) => void,
) {
  const controller = new AbortController();
  const { signal } = controller;
  const size = { width: source.width, height: source.height };
  void (async () => {
    let admitted: ScopeResult | null = null;
    try {
      // Strict-mode cleanup or a same-turn cancellation can prevent dispatch entirely.
      await Promise.resolve();
      if (signal.aborted) return;
      if (fullScopeAvailable(source)) {
        const result = await source.measure(view, signal);
        if (!signal.aborted && admitScopeResult(size, view, result)) admitted = result;
      }
    } catch {
      // An active failure is visible; a superseded request never publishes.
    }
    if (!signal.aborted) publish(admitted);
  })();
  return () => controller.abort();
}
