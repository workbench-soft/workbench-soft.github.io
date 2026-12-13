import { ROUTES } from '../../site/routes.ts';
import { siteLang } from '../../shared/langs.ts';
import { privacyLinkCopy } from '../../kinetic/privacy-link-copy.ts';

export function KineticPrivacyLink({ locale }: { locale?: string }) {
  const copy = privacyLinkCopy(locale);
  return (
    <a
      class="kinetic-privacy-link"
      href={ROUTES.privacy[siteLang(copy.lang)]}
      target="_blank"
      rel="noopener noreferrer"
      lang={copy.lang}
    >
      {copy.label}
    </a>
  );
}
