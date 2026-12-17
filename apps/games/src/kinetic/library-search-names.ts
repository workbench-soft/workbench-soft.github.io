import { signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import type { Kind } from '../shared/machine.ts';

/** Names in the languages the page doesn't show; empty until the first search loads them. */
export const searchNames = signal<Partial<Record<Kind, string>>>({});
let loading: Promise<void> | undefined;

/** Loads the names once. After a failed load the next search tries again. */
export function loadSearchNames(load = () => import('./i18n/search-names.ts')): Promise<void> {
  loading ??= load().then(
    (names) => {
      searchNames.value = names.default;
    },
    (error: unknown) => {
      loading = undefined;
      console.error('kinetic-search-names-unavailable', error);
    },
  );
  return loading;
}

/** True while the person searches; the first search loads the names. */
export function useSearchNames(query: string): boolean {
  const searching = query.trim() !== '';
  useEffect(() => {
    if (searching) void loadSearchNames();
  }, [searching]);
  return searching;
}
