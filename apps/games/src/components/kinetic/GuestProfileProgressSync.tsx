import { useEffect, useRef, useState } from 'preact/hooks';
import { SyncThrottle, syncProfileProgress, type ProfileSyncResult } from '../../kinetic/profile-progress-sync.ts';
import { profileSyncCopy } from '../../kinetic/profile-sync-copy.ts';

const UPDATED = 'kinetic-campaign-updated';
type Props = {
  profileId: string;
  locale?: string;
  sync?: (profileId: string) => Promise<ProfileSyncResult>;
  interval?: number;
};

// Syncs on open and after local progress changes, at most once per interval.
export function GuestProfileProgressSync({ profileId, locale, sync = syncProfileProgress, interval }: Props) {
  const copy = profileSyncCopy(locale);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const throttle = useRef<SyncThrottle | undefined>(undefined);

  useEffect(() => {
    const text = profileSyncCopy(locale);
    const events = window;
    let active = true;
    let importing = false;
    const run = async () => {
      setBusy(true);
      setStatus(text.syncing);
      let result: ProfileSyncResult;
      try {
        result = await sync(profileId);
      } catch {
        result = { kind: 'failed' };
      }
      if (!active) return;
      setBusy(false);
      if (result.kind !== 'synced') {
        const messages = { 'too-large': text.tooLarge, failed: text.failed, 'session-changed': text.session };
        setStatus(messages[result.kind]);
        return;
      }
      setStatus(text.syncedCount(result.completed));
      if (!result.changed) return;
      importing = true;
      events.dispatchEvent(new Event(UPDATED));
      importing = false;
    };
    const current = new SyncThrottle(run, interval);
    throttle.current = current;
    const changed = () => {
      if (!importing) current.request();
    };
    events.addEventListener(UPDATED, changed);
    current.request();
    return () => {
      active = false;
      current.dispose();
      events.removeEventListener(UPDATED, changed);
    };
  }, [profileId, locale, sync, interval]);

  return (
    <section aria-label={copy.action} lang={copy.lang}>
      <p>{copy.note}</p>
      <button type="button" disabled={busy} onClick={() => throttle.current?.request(true)}>
        {copy.action}
      </button>
      <output>{status}</output>
    </section>
  );
}
