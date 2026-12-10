import { LANG_NAMES, LANGS, type Lang } from '../../shared/langs.ts';
import { languageSettingCopy } from '../../kinetic/language-setting-copy.ts';

type Props = { lang: Lang; onChange: (lang: Lang) => void };

/** Picks the Kinetic language; the choice is shared with the rest of Workbench Games. */
export function LanguageSettings({ lang, onChange }: Props) {
  const copy = languageSettingCopy(lang);
  return (
    <div class="language-setting">
      <label for="kinetic-language">{copy.label}</label>
      <select
        id="kinetic-language"
        value={lang}
        aria-describedby="kinetic-language-note"
        onChange={(event) => onChange(event.currentTarget.value as Lang)}
      >
        {LANGS.map((code) => (
          <option key={code} value={code} lang={code}>
            {LANG_NAMES[code]}
          </option>
        ))}
      </select>
      <small id="kinetic-language-note">{copy.note}</small>
    </div>
  );
}
