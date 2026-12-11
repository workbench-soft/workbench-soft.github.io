import { isLang, LANG_NAMES, LANGS } from '../../shared/langs.ts';
import type { TutorialCopy } from '../../kinetic/tutorial-copy.ts';
import type { TutorialSession } from '../../kinetic/tutorial-session.ts';

export function TutorialPreferences({
  session,
  copy,
  busy,
}: {
  session: TutorialSession;
  copy: TutorialCopy;
  busy: boolean;
}) {
  const state = session.editor;
  return (
    <div class="tutorial-preferences">
      <label htmlFor="tutorial-language">
        {copy.language}
        <select
          id="tutorial-language"
          value={session.language}
          disabled={busy}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (isLang(value)) session.setLanguage(value);
          }}
        >
          {LANGS.map((lang) => (
            <option key={lang} value={lang} lang={lang}>
              {LANG_NAMES[lang]}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        aria-pressed={state.sound.enabled}
        disabled={busy || !state.sound.available}
        onClick={() => void state.sound.toggle()}
      >
        {state.sound.enabled ? copy.soundOn : copy.soundOff}
      </button>
      <button
        type="button"
        aria-pressed={state.orbit}
        disabled={busy}
        onClick={() => document.getElementById('orbit')?.click()}
      >
        {state.orbit ? copy.view3d : copy.view2d}
      </button>
    </div>
  );
}
