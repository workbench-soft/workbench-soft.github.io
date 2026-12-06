import { useState } from 'preact/hooks';
import type { Kind } from '../shared/machine.ts';
import {
  browserStorage,
  readPreferences,
  rememberPart,
  savePreferences,
  toggleFavorite,
} from './library-preferences.ts';

export function usePartPreferences(onSelect: (kind: Kind) => void) {
  const [preferences, setPreferences] = useState(() => readPreferences(browserStorage()));
  const save = (next: typeof preferences) => {
    setPreferences(next);
    savePreferences(browserStorage(), next);
  };
  const remember = (kind: Kind) => {
    save(rememberPart(preferences, kind));
    onSelect(kind);
  };
  const favorite = (kind: Kind) => save(toggleFavorite(preferences, kind));
  return { preferences, remember, favorite };
}
