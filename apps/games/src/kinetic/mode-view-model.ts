import type { ModeState, Specialty, Standing } from '../shared/machine-mode-types.ts';
import { fill } from './i18n/define.ts';
import type { ModeText } from './mode-copy.ts';
import type { ModeView } from './mode-client.ts';

export type PlayerRow = { id: string; label: string; detail: string; current: boolean };

export function playerName(state: ModeState, id: string, text: ModeText) {
  const index = state.players.findIndex((p) => p.participantId === id);
  return fill(text.player, { n: index >= 0 ? index + 1 : state.players.length + 1 });
}

export const rolesText = (held: readonly Specialty[] | undefined, text: ModeText) =>
  (held ?? []).map((role) => text[role]).join(', ');

// Each row names the player and spells out host, you, away, ready, roles and
// competition status in words, so nothing depends on colour alone.
export function playerRows(view: ModeView, text: ModeText): PlayerRow[] {
  const { state, you } = view;
  return state.players.map((player) => {
    const id = player.participantId;
    const marks = [id === you && text.you, id === state.host && text.host, player.awayAt !== undefined && text.away];
    const label = [playerName(state, id, text), ...marks].filter(Boolean).join(' · ');
    const competitor = state.competition?.competitors.find((c) => c.participantId === id);
    const detail =
      state.phase === 'lobby'
        ? player.ready || id === state.host
          ? text.ready
          : text.notReady
        : competitor
          ? text[competitor.status === 'finished' ? 'done' : competitor.status]
          : rolesText(state.roles?.assignments[id], text);
    return { id, label, detail, current: state.turn?.active === id };
  });
}

export function turnLines(view: ModeView, text: ModeText, now = Date.now()) {
  const turn = view.state.turn;
  if (!turn || view.state.phase !== 'playing') return [];
  const next = turn.order[(turn.order.indexOf(turn.active) + 1) % turn.order.length];
  const lines = [
    turn.active === view.you ? text.yourTurn : fill(text.turnOf, { name: playerName(view.state, turn.active, text) }),
    fill(text.next, { name: playerName(view.state, next, text) }),
  ];
  if (turn.deadline !== undefined) {
    const left = Math.max(0, Math.ceil((turn.deadline + view.skew - now) / 1000));
    lines.push(fill(text.timeLeft, { n: left }));
  }
  return lines;
}

export function standingLine(state: ModeState, row: Standing, text: ModeText) {
  const result = row.won ? fill(text.best, { parts: row.parts ?? 0, ticks: row.ticks ?? 0 }) : text.noWin;
  const attempts = fill(text.attempts, { n: row.attempts });
  return [fill(text.place, { n: row.place }), playerName(state, row.participantId, text), result, attempts].join(' · ');
}

export const isHost = (view?: ModeView) => !!view?.you && view.you === view.state.host;
export const isCompetitor = (view?: ModeView) =>
  !!view?.state.competition?.competitors.some((c) => c.participantId === view.you);
