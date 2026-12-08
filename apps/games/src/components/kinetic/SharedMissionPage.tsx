import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { useSharedMission } from '../../kinetic/use-shared-mission.ts';
import { CustomMissionViewer } from './CustomMissionViewer.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { CustomSharedEditor } from './CustomSharedEditor.tsx';

export function SharedMissionPage({ client }: { client?: CustomShareClient }) {
  const { input, setInput, session, setSession, message, busy, open } = useSharedMission(client);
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
    <section aria-label="Open shared mission">
      <p>Open a verified custom mission without an account. Your attempt remains local to this device.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void open();
        }}
      >
        <label>
          Mission access link or code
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
          Open shared mission
        </button>
      </form>
      <output aria-live="polite">{message}</output>
      <p>
        If a link was opened here, its secret has been removed from the address bar. Keep the original link to reopen
        it.
      </p>
    </section>
  );
}
