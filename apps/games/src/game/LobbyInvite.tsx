import { useCopyLink } from './common.tsx';
import { t } from './i18n.ts';

export function LobbyInvite({ code }: { code: string }) {
  const { link, copied, copy } = useCopyLink(code);
  return (
    <section class="card invite">
      <h2>{t('invite')}</h2>
      <p class="muted">{t('inviteHint')}</p>
      <div class="invite-row">
        <input
          class="invite-link"
          readOnly
          value={link}
          aria-label={t('invite')}
          onFocus={(e) => e.currentTarget.select()}
        />
        <button type="button" class="btn" onClick={copy}>
          {copied ? t('copied') : t('copy')}
        </button>
        {'share' in navigator && (
          <button
            type="button"
            class="btn btn-ghost"
            onClick={() => navigator.share({ title: t('appName'), url: link }).catch(() => {})}
          >
            {t('share')}
          </button>
        )}
      </div>
    </section>
  );
}
