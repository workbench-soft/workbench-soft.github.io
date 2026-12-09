import { TEAMS } from '../shared/protocol.ts';
import { Avatar } from './common.tsx';
import { t } from './i18n.ts';
import { room, send } from './store.ts';

export function LobbyTeams({ host }: { host: boolean }) {
  const view = room.value!;
  return (
    <section class="teams">
      {TEAMS.map((team) => {
        const members = view.players.filter((p) => p.team === team && p.online);
        const mine = view.players.find((p) => p.id === view.you)?.team === team;
        return (
          <div class={`team team-${team}`}>
            <h3>{t(team)}</h3>
            <ul>
              {members.map((p) => (
                <li>
                  <Avatar player={p} size={24} /> {p.name}
                </li>
              ))}
            </ul>
            {!mine && (
              <button type="button" class="btn btn-small" onClick={() => send({ t: 'team', team })}>
                {t('joinTeam')}
              </button>
            )}
          </div>
        );
      })}
      {host && (
        <button type="button" class="link-btn" onClick={() => send({ t: 'shuffle' })}>
          {t('shuffle')}
        </button>
      )}
    </section>
  );
}
