import { useState } from 'preact/hooks';
import { DRAW_TIME_OPTIONS, LANG_NAMES, LANGS, ROUND_OPTIONS, type Settings, type Speed } from '../shared/protocol.ts';
import { Field, LevelField } from './fields.tsx';
import { t } from './i18n.ts';
import { send } from './store.ts';

const set = (settings: Partial<Settings>) => send({ t: 'settings', settings });

export function LobbySettings({ s, host }: { s: Settings; host: boolean }) {
  const [words, setWords] = useState(s.customWords);
  return (
    <details class="settings-fold">
      <summary>⚙️ {t('settings')}</summary>
      <fieldset class="settings" disabled={!host}>
        {s.mode !== 'telephone' && (
          <Field label={t('rounds')}>
            <select value={s.rounds} onChange={(e) => set({ rounds: Number(e.currentTarget.value) })}>
              {ROUND_OPTIONS.map((n) => (
                <option value={n}>{n}</option>
              ))}
            </select>
          </Field>
        )}
        {s.mode === 'guess' && !s.kids && (
          <Field label={t('drawTime')}>
            <select value={s.drawTime} onChange={(e) => set({ drawTime: Number(e.currentTarget.value) })}>
              {DRAW_TIME_OPTIONS.map((n) => (
                <option value={n}>{t('seconds', { n })}</option>
              ))}
            </select>
          </Field>
        )}
        {s.mode === 'telephone' && (
          <Field label={t('speed')}>
            <select value={s.speed} onChange={(e) => set({ speed: e.currentTarget.value as Speed })}>
              {(['fast', 'normal', 'slow'] as Speed[]).map((v) => (
                <option value={v}>{t(v)}</option>
              ))}
            </select>
          </Field>
        )}
        <Field label={t('wordLang')}>
          <select value={s.wordLang} onChange={(e) => set({ wordLang: e.currentTarget.value as Settings['wordLang'] })}>
            {LANGS.map((code) => (
              <option key={code} value={code}>
                {LANG_NAMES[code]}
              </option>
            ))}
          </select>
        </Field>
        {s.mode === 'guess' && !s.kids && <LevelField s={s} set={set} />}
        {s.mode === 'guess' && !s.kids && (
          <label class="check">
            <input type="checkbox" checked={s.hints} onChange={(e) => set({ hints: e.currentTarget.checked })} />
            {t('hints')}
          </label>
        )}
        {s.mode !== 'telephone' && !(s.mode === 'guess' && s.kids) && (
          <>
            <Field label={t('customWords')}>
              <textarea
                rows={2}
                value={host ? words : s.customWords}
                maxLength={5000}
                placeholder={t('customWordsHint')}
                onInput={(e) => setWords(e.currentTarget.value)}
                onBlur={() => set({ customWords: words })}
              />
            </Field>
            <label class="check">
              <input
                type="checkbox"
                checked={s.customOnly}
                onChange={(e) => set({ customOnly: e.currentTarget.checked })}
              />
              {t('customOnly')}
            </label>
          </>
        )}
      </fieldset>
    </details>
  );
}
