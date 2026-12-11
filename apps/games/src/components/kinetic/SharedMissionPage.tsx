import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { useSharedMission } from '../../kinetic/use-shared-mission.ts';
import { CustomMissionViewer } from './CustomMissionViewer.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { CustomSharedEditor } from './CustomSharedEditor.tsx';
import { sessionPanelCopy } from './session-panel-copy.ts';

export function SharedMissionPage({ client }: { client?: CustomShareClient }) {
  const { input, setInput, session, setSession, message, busy, open } = useSharedMission(client);
  const t = sessionPanelCopy();
  if (session?.mode === 'editor')
    return (
      <CustomSharedEditor
        challenge={session.challenge}
        revisionId={session.revisionId}
        onClose={() => setSession(undefined)}
      />
    );
  if (session)
    return session.mode === 'viewer' ? (
      <CustomMissionViewer challenge={session.challenge} onClose={() => setSession(undefined)} />
    ) : (
      <CustomPlayerPanel challenge={session.challenge} onClose={() => setSession(undefined)} />
    );
  return (
    <section aria-label={t.openAria} lang={t.lang}>
      <p>{t.sharedIntro}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void open();
        }}
      >
        <label>
          {t.linkLabel}
          <input
            type="password"
            autoComplete="off"
            value={input}
            disabled={busy}
            onInput={(event) => setInput(event.currentTarget.value)}
            required
          />
        </label>
        <button type="submit" disabled={busy || !input.trim()}>
          {t.open}
        </button>
      </form>
      <output aria-live="polite">{message}</output>
      <p>{t.secretNote}</p>
    </section>
  );
}
