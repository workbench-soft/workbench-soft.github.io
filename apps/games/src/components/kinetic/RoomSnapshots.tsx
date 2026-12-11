import { useState } from 'preact/hooks';
import type { SnapshotSummary } from '../../shared/machine-room-records.ts';
import { RoomSnapshotSave } from './RoomSnapshotSave.tsx';
import { roomSnapshotsCopy } from '../../kinetic/room-snapshots-copy.ts';
import { roomActivityCopy } from '../../kinetic/room-activity-copy.ts';
import { actorName, relativeTime } from '../../kinetic/room-records-format.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export type SnapshotActions = {
  canSave: boolean;
  canRestore: boolean;
  canFork: boolean;
  busy: boolean;
  status: string;
  onSave: (name: string) => void;
  onRestore: (id: string) => void;
  onFork: (id: string) => void;
};
type Props = SnapshotActions & { snapshots: readonly SnapshotSummary[]; now: number; locale?: string };

/** Save the shared design under a name, restore it for everyone after a confirm, or fork it. */
export function RoomSnapshots(props: Props) {
  const { snapshots, now, locale, busy } = props;
  const copy = roomSnapshotsCopy(locale);
  const people = roomActivityCopy(locale);
  const [confirming, setConfirming] = useState('');
  const title = (entry: SnapshotSummary) => (entry.auto ? fill(copy.auto, { name: entry.name }) : entry.name);
  const chosen = snapshots.find((entry) => entry.id === confirming);
  return (
    <section class="room-snapshots" aria-labelledby="room-snapshots-heading" lang={copy.lang}>
      <h3 id="room-snapshots-heading">{copy.title}</h3>
      <RoomSnapshotSave copy={copy} disabled={!props.canSave || busy} onSave={props.onSave} />
      {snapshots.length ? (
        <ul>
          {snapshots.toReversed().map((entry) => (
            <li key={entry.id}>
              <span>
                <strong>{title(entry)}</strong>
                {' · ' + actorName(people, entry) + ' · '}
                <time dateTime={new Date(entry.at).toISOString()}>{relativeTime(copy.lang, entry.at, now)}</time>
              </span>
              <button
                type="button"
                disabled={!props.canRestore || busy}
                aria-label={fill(copy.restoreLabel, { name: title(entry) })}
                onClick={() => setConfirming(entry.id)}
              >
                {copy.restore}
              </button>
              <button
                type="button"
                disabled={!props.canFork || busy}
                aria-label={fill(copy.forkLabel, { name: title(entry) })}
                onClick={() => props.onFork(entry.id)}
              >
                {copy.fork}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>{copy.empty}</p>
      )}
      {chosen && (
        <fieldset aria-label={copy.confirmRestore}>
          <p>{fill(copy.confirm, { name: title(chosen) })}</p>
          <button
            type="button"
            disabled={!props.canRestore || busy}
            onClick={() => (props.onRestore(chosen.id), setConfirming(''))}
          >
            {copy.confirmRestore}
          </button>
          <button type="button" onClick={() => setConfirming('')}>
            {copy.cancel}
          </button>
        </fieldset>
      )}
      <output>{props.status}</output>
    </section>
  );
}
