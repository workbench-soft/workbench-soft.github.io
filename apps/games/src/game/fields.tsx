import { DIFFICULTIES, LEVEL_LANGS, type Difficulty, type Settings } from '../shared/protocol.ts';
import { t } from './i18n.ts';

const LEVEL_KEY = { easy: 'easyWords', medium: 'mediumWords', hard: 'hardWords' } as const;

export function Field({ label, children }: { label: string; children: preact.ComponentChildren }) {
  return (
    <label class="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

/** The word level of guess the drawing, with a note when the word language has no levels. */
export function LevelField({ s, set }: { s: Settings; set: (next: Partial<Settings>) => void }) {
  return (
    <Field label={t('difficulty')}>
      <select value={s.difficulty} onChange={(e) => set({ difficulty: e.currentTarget.value as Difficulty })}>
        {DIFFICULTIES.map((level) => (
          <option key={level} value={level}>
            {t(LEVEL_KEY[level])}
          </option>
        ))}
      </select>
      {s.difficulty !== 'easy' && !LEVEL_LANGS.includes(s.wordLang) && <small>{t('levelLangs')}</small>}
    </Field>
  );
}
