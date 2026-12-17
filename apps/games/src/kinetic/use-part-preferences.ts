import { useRef, useState } from 'preact/hooks';
import type { Kind } from '../shared/machine.ts';
import {
  browserStorage,
  readPreferences,
  rememberPart,
  savePreferences,
  toggleFavorite,
} from './library-preferences.ts';

type Preferences = ReturnType<typeof readPreferences>;
type Latest = { preferences: Preferences; onSelect: (kind: Kind) => void; set: (next: Preferences) => void };
type Actions = { remember: (kind: Kind) => void; favorite: (kind: Kind) => void };

function save(latest: Latest, next: Preferences) {
  latest.preferences = next;
  latest.set(next);
  savePreferences(browserStorage(), next);
}

function actionsFor(latest: { current: Latest }): Actions {
  return {
    remember: (kind) => {
      save(latest.current, rememberPart(latest.current.preferences, kind));
      latest.current.onSelect(kind);
    },
    favorite: (kind) => save(latest.current, toggleFavorite(latest.current.preferences, kind)),
  };
}

/** The callbacks keep one identity across renders, so memoized library tiles skip unchanged renders. */
export function usePartPreferences(onSelect: (kind: Kind) => void) {
  const [preferences, setPreferences] = useState(() => readPreferences(browserStorage()));
  const latest = useRef<Latest>({ preferences, onSelect, set: setPreferences });
  latest.current = { preferences, onSelect, set: setPreferences };
  const actions = useRef<Actions | undefined>(undefined);
  actions.current ??= actionsFor(latest);
  return { preferences, ...actions.current };
}
