import type { ActivityEntry } from '../../shared/machine-room-records.ts';
import { roomActivityCopy } from '../../kinetic/room-activity-copy.ts';
import { actorName, operationName, relativeTime } from '../../kinetic/room-records-format.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { entries: readonly ActivityEntry[]; now: number; locale?: string };

/** Who changed the shared design, what they did and when, newest first. */
export function RoomActivity({ entries, now, locale }: Props) {
  const copy = roomActivityCopy(locale);
  return (
    <section class="room-activity" aria-labelledby="room-activity-heading" lang={copy.lang}>
      <h3 id="room-activity-heading">{copy.title}</h3>
      {entries.length ? (
        <ol>
          {entries.map((entry) => (
            <li key={entry.rev}>
              <strong>{actorName(copy, entry)}</strong> {operationName(copy, entry.op)}
              <span class="room-activity-meta">
                {' · ' + fill(copy.revision, { rev: entry.rev })}
                {entry.at && (
                  <>
                    {' · '}
                    <time dateTime={new Date(entry.at).toISOString()}>{relativeTime(copy.lang, entry.at, now)}</time>
                  </>
                )}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p>{copy.empty}</p>
      )}
    </section>
  );
}
