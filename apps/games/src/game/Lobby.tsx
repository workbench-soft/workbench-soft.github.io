import { type Mode } from '../shared/protocol.ts';
import { GAME_EMOJI } from '../site/routes.ts';
import { Chat } from './Chat.tsx';
import { AdSlot, DevAdsSwitch, PlayerList } from './common.tsx';
import { LobbyInvite } from './LobbyInvite.tsx';
import { LobbySettings } from './LobbySettings.tsx';
import { LobbyTeams } from './LobbyTeams.tsx';
import { RemoveAdsChip } from './RemoveAds.tsx';
import { HowTo } from './kids.tsx';
import { t } from './i18n.ts';
import { room, send } from './store.ts';

const MODES: Mode[] = ['guess', 'telephone', 'duel'];
const NEED: Record<Mode, number> = { guess: 2, telephone: 2, duel: 4 };

export function Lobby() {
  const view = room.value!;
  const host = view.you === view.hostId;
  const s = view.settings;
  const online = view.players.filter((p) => p.online).length;
  const enough = online >= NEED[s.mode];
  return (
    <div class="lobby">
      <div class="lobby-main">
        <LobbyInvite code={view.code} />
        <section class="card">
          <h2>{t('game')}</h2>
          <div class="modes">
            {MODES.map((mode) => (
              <button
                type="button"
                aria-pressed={s.mode === mode}
                class={`mode mode-${mode}${s.mode === mode ? ' on' : ''}`}
                disabled={!host}
                title={t(`${mode}Short`)}
                onClick={() => send({ t: 'settings', settings: { mode } })}
              >
                <span class="mode-pic" aria-hidden="true">
                  {GAME_EMOJI[mode]}
                </span>
                <strong>{t(mode)}</strong>
                {mode === 'duel' && <small class="tag">{t('age8')}</small>}
              </button>
            ))}
          </div>
          <HowTo mode={s.mode} kids={s.kids} />
          {s.mode === 'guess' && !s.kids && <p class="muted points-rule">{t('pointsRule')}</p>}
          <label class="check kids-switch">
            <input
              type="checkbox"
              checked={s.kids}
              disabled={!host}
              onChange={(e) => send({ t: 'settings', settings: { kids: e.currentTarget.checked } })}
            />
            <span>
              👶 <b>{t('kids')}</b> <small class="muted">{t('kidsHint')}</small>
            </span>
          </label>
          {s.mode === 'duel' && <LobbyTeams host={host} />}
          <div class="start">
            {host ? (
              <button
                type="button"
                class="btn btn-big btn-play"
                disabled={!enough}
                onClick={() => send({ t: 'start' })}
              >
                ▶ {t('start')}
              </button>
            ) : (
              <p class="wait-host">⏳ {t('waitHost')}</p>
            )}
            {!enough && <p class="muted">{t('needPlayers', { n: NEED[s.mode] })}</p>}
          </div>
          <LobbySettings s={s} host={host} key={s.mode} />
        </section>
        <AdSlot />
        <RemoveAdsChip />
        <DevAdsSwitch />
      </div>
      <aside class="lobby-side">
        <section class="card">
          <h2>
            {t('players')} <small class="muted">{online}/12</small>
          </h2>
          <PlayerList scores={false} />
        </section>
        <Chat />
      </aside>
    </div>
  );
}
