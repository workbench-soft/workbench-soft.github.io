import { fill } from '../../kinetic/i18n/define.ts';
import { attemptText, isCompetitor } from '../../kinetic/mode-view-model.ts';
import { action, TimeLeft, type HudProps } from './ModeAction.tsx';
import { ModeMachines } from './ModeMachines.tsx';

// N08: submit, finish, give up and share for competitors; a note for spectators.
export function CompetitionHud({ view, text, onCommand }: HudProps) {
  const { competition } = view.state;
  if (!competition) return null;
  const me = competition.competitors.find((c) => c.participantId === view.you);
  return (
    <section aria-label={text.competition}>
      <TimeLeft deadline={competition.deadline} view={view} text={text} />
      {!isCompetitor(view) && <p>{text.watching}</p>}
      {me && (
        <output>
          {fill(text.attempts, { n: me.attempts })} · {text[me.status === 'finished' ? 'done' : me.status]}
          {me.last && <strong>{attemptText(me.last, text)}</strong>}
        </output>
      )}
      <div class="mode-actions">
        {me?.status === 'building' && (
          <>
            {action(text.attempt, () => onCommand({ t: 'comp-attempt' }))}
            {action(text.finish, () => onCommand({ t: 'comp-finish' }))}
            {action(text.forfeit, () => onCommand({ t: 'comp-forfeit' }))}
          </>
        )}
        {me && !me.shared && action(text.share, () => onCommand({ t: 'comp-share' }))}
      </div>
      <ModeMachines view={view} text={text} />
    </section>
  );
}
