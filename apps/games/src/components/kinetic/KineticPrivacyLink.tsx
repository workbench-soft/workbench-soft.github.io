import { ROUTES } from '../../site/routes.ts';

export function KineticPrivacyLink({ locale = 'en' }: { locale?: string }) {
  const lang = locale.toLowerCase().split('-')[0] === 'ru' ? 'ru' : 'en';
  return (
    <a class="kinetic-privacy-link" href={ROUTES.privacy[lang]} target="_blank" rel="noopener noreferrer" lang={lang}>
      {lang === 'ru' ? 'Конфиденциальность (в новой вкладке)' : 'Privacy policy (opens in a new tab)'}
    </a>
  );
}
