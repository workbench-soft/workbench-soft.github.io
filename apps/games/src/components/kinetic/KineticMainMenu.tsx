import { MenuControls } from './MenuControls.tsx';
import { useRef, useState } from 'preact/hooks';
import { menuCopy } from '../../kinetic/menu-copy.ts';
import type { MenuDestination } from '../../kinetic/menu-data.ts';
import { useMenuData } from '../../kinetic/menu-data-hook.ts';
import { launchMenuLesson, launchMenuMission, launchMenuWorkshop, menuEditorUrl } from '../../kinetic/menu-launch.ts';
import { languageUrl, saveLanguage } from '../../kinetic/language-control.ts';
import { kineticLang } from '../../kinetic/i18n/lang.ts';
import { MenuHome, type MenuMode } from './MenuHome.tsx';
import { MenuMissionContent } from './MenuMissionContent.tsx';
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
  const data = useMenuData();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef(false);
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
    if (mode === 'workshop' || mode === 'workshop3d')
      void launch(() => launchMenuWorkshop(editor, undefined, mode === 'workshop3d' ? 'spatial' : 'planar'));
    else setSection(mode);
  };
  const choose = (level: number) => {
    if (data) void launch(() => launchMenuMission(editor, level, data));
  };
  return (
    <div class="main-menu" lang={t.lang}>
      <MenuControls home={section === 'home'} busy={busy} label={t.home} onBack={() => setSection('home')} />
      {section !== 'home' && <h1 id="menu-heading">{t[section]}</h1>}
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
      {section === 'campaigns' && (
        <MenuMissionContent>{data && <MenuCampaigns data={data} busy={busy} onChoose={choose} />}</MenuMissionContent>
      )}
      {section === 'lessons' && (
        <StarterModes
          language={t.lang}
          busy={busy || !data}
          onLearn={() => data && void launch(() => launchMenuLesson(editor, data))}
          onExample={(example) => void launch(() => launchMenuWorkshop(editor, example))}
        />
      )}
      {section === 'challenges' && (
        <MenuMissionContent>
          <MenuChallenges connected={!busy && !!data} onChoose={choose} />
        </MenuMissionContent>
      )}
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
      {section === 'settings' && import.meta.env.PUBLIC_KINETIC_DIRECT === '1' && <div id="kinetic-update-settings" />}
      <KineticPrivacyLink locale={t.lang} />
    </div>
  );
}
