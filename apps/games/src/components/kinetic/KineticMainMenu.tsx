import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { menuCopy } from '../../kinetic/menu-copy.ts';
import { loadMenuData, type MenuData, type MenuDestination } from '../../kinetic/menu-data.ts';
import { launchMenuLesson, launchMenuMission, launchMenuWorkshop, menuEditorUrl } from '../../kinetic/menu-launch.ts';
import { languageUrl, saveLanguage } from '../../kinetic/language-control.ts';
import { kineticLang } from '../../kinetic/i18n/lang.ts';
import { MenuHome, type MenuMode } from './MenuHome.tsx';
import { MenuCampaigns } from './MenuCampaigns.tsx';
import { MenuProjects } from './MenuProjects.tsx';
import { StarterModes } from './StarterModes.tsx';
import { MenuChallenges } from './MenuChallenges.tsx';
import { LanguageSettings } from './LanguageSettings.tsx';
import { KineticPrivacyLink } from './KineticPrivacyLink.tsx';
import { useMenuNavigation } from '../../kinetic/menu-navigation.ts';
import { navigateWithSoundtrack } from '../../kinetic/soundtrack-control.ts';

export function KineticMainMenu({ editor }: { editor: URL }) {
  const t = menuCopy();
  const [section, setSection] = useMenuNavigation();
  const [data, setData] = useState<MenuData>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef(false);
  useEffect(() => {
    let active = true;
    void loadMenuData().then((value) => {
      if (active) setData(value);
    });
    return () => {
      active = false;
    };
  }, []);
  useLayoutEffect(() => {
    document.getElementById('menu-heading')?.focus();
  }, [section]);
  const launch = async (action: () => Promise<URL>) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setFailed(false);
    try {
      navigateWithSoundtrack(await action());
    } catch {
      setFailed(true);
      setBusy(false);
      pending.current = false;
    }
  };
  const open = (destination: MenuDestination) => navigateWithSoundtrack(menuEditorUrl(editor, destination));
  const select = (mode: MenuMode) => {
    setFailed(false);
    if (mode === 'workshop') void launch(() => launchMenuWorkshop(editor));
    else setSection(mode);
  };
  const choose = (level: number) => {
    if (data) void launch(() => launchMenuMission(editor, level, data));
  };
  return (
    <div class="main-menu" lang={t.lang}>
      {section !== 'home' && (
        <button type="button" disabled={busy} onClick={() => setSection('home')}>
          {'‹ ' + t.home}
        </button>
      )}
      <h1 id="menu-heading" tabIndex={-1}>
        {section === 'home' ? 'KINETIC' : t[section]}
      </h1>
      {failed && <p role="alert">{t.failed}</p>}
      {busy && <output>{t.opening}</output>}
      {section === 'home' && (
        <MenuHome
          busy={busy}
          canContinue={!!data?.next}
          onContinue={() => data?.next && open(data.next)}
          onSelect={select}
        />
      )}
      {section === 'campaigns' && data && <MenuCampaigns data={data} busy={busy} onChoose={choose} />}
      {section === 'lessons' && (
        <StarterModes
          language={t.lang}
          busy={busy || !data}
          onLearn={() => data && void launch(() => launchMenuLesson(editor, data))}
          onExample={(example) => void launch(() => launchMenuWorkshop(editor, example))}
        />
      )}
      {section === 'challenges' && <MenuChallenges connected={!busy && !!data} onChoose={choose} />}
      {section === 'projects' && data && <MenuProjects data={data} busy={busy} onOpen={open} />}
      {section === 'settings' && (
        <LanguageSettings
          lang={kineticLang()}
          onChange={(lang) => {
            saveLanguage(lang);
            navigateWithSoundtrack(languageUrl(location.href, lang));
          }}
        />
      )}
      <KineticPrivacyLink locale={t.lang} />
    </div>
  );
}
