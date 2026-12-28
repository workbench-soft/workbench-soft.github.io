import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { MenuMode } from '../components/kinetic/MenuHome.tsx';

export type MenuSection = Exclude<MenuMode, 'workshop' | 'workshop3d'> | 'home';
const sections = new Set<MenuSection>(['campaigns', 'lessons', 'challenges', 'projects', 'settings']);

export function menuSection(hash: string): MenuSection {
  const value = hash.slice(1) as MenuSection;
  return sections.has(value) ? value : 'home';
}

export function menuSectionUrl(url: URL, section: MenuSection) {
  const next = new URL(url);
  next.hash = section === 'home' ? '' : section;
  return next;
}

function useSectionFocus(section: MenuSection) {
  const previousSection = useRef(section);
  useLayoutEffect(() => {
    const previous = previousSection.current;
    if (previous === section) return;
    previousSection.current = section;
    if (section !== 'home') window.scrollTo(0, 0);
    const target = section === 'home' ? `button[data-menu-mode="${previous}"]` : '#menu-back';
    document.querySelector<HTMLButtonElement>(target)?.focus();
  }, [section]);
}

export function useMenuNavigation() {
  const [section, setSection] = useState<MenuSection>(() => menuSection(location.hash));
  useEffect(() => {
    const refresh = () => setSection(menuSection(location.hash));
    window.addEventListener('popstate', refresh);
    window.addEventListener('hashchange', refresh);
    return () => {
      window.removeEventListener('popstate', refresh);
      window.removeEventListener('hashchange', refresh);
    };
  }, []);
  const select = (next: MenuSection) => {
    if (next === section) return;
    const url = menuSectionUrl(new URL(location.href), next);
    if (next === 'home') history.replaceState(null, '', url);
    else history.pushState(null, '', url);
    setSection(next);
  };
  useSectionFocus(section);
  return [section, select] as const;
}
