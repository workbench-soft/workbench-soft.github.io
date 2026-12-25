import { fill } from '../../kinetic/i18n/define.ts';
import { isCompetitor } from '../../kinetic/mode-view-model.ts';
import { ModeCountdown } from './ModeCountdown.tsx';
import { action, type ModePlayProps as Props } from './mode-action.tsx';

// N08: submit, finish, give up and share for competitors; a note for spectators.
export function ModeCompetition({ view, text, onCommand }: Props) {
  if (!view.state.competition) return null;
  if (!isCompetitor(view)) return <p>{text.watching}</p>;
  const me = view.state.competition.competitors.find((c) => c.participantId === view.you);
  const building = me?.status === 'building';
  return (
    <section aria-label={text.competition}>
      <output>
        {me && fill(text.attempts, { n: me.attempts })} · {me && text[me.status === 'finished' ? 'done' : me.status]}
      </output>
      <ModeCountdown view={view} text={text} />
      <div class="mode-actions">
        {building && action(text.attempt, () => onCommand({ t: 'comp-attempt' }))}
        {building && action(text.finish, () => onCommand({ t: 'comp-finish' }))}
        {building && action(text.forfeit, () => onCommand({ t: 'comp-forfeit' }))}
        {action(text.share, () => onCommand({ t: 'comp-share' }))}
      </div>
    </section>
  );
}
