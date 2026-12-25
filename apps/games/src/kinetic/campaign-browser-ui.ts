import { h, render } from 'preact';
import { CampaignBrowser } from '../components/kinetic/CampaignBrowser.tsx';
import { campaignId, campaignIds } from '../shared/machine-curated-campaign.ts';
import type { CampaignRecord } from './campaign-notebook.ts';
import type { RecentProject } from './recent-project-record.ts';
import type { EditorState } from './state.ts';
import { openCampaignCheckpoints } from './campaign-checkpoint.ts';
import { chooseLevel } from './actions.ts';
import { roomLink } from './room-address.ts';
import { campaignRefreshQueue } from './campaign-refresh-queue.ts';
import { el } from './dom.ts';
import { CampaignContent } from '../components/kinetic/campaign-content.ts';
import { roomCampaignHistory, type RoomCampaignHistory } from './room-campaign-history.ts';
import { refreshRoomCredits } from './campaign-ui.ts';
import { runBlocked } from './run-control-state.ts';
import type { CampaignBrowserProps } from '../components/kinetic/campaign-browser-props.ts';
import { simulationAction } from './transport-ui.ts';
import { loadCampaignBrowserData } from './campaign-browser-data.ts';
import { playCampaignMission } from './campaign-session-launch.ts';

const PRELOAD_DELAY = 3000;

function mount(s: EditorState) {
  let completed: number[] = [];
  let records: CampaignRecord[] = [];
  let projects: RecentProject[] = [];
  let progressState: CampaignBrowserProps['progressState'] = 'loading';
  let version = 0;
  let last = '';
  let lastHistory: RoomCampaignHistory | undefined;
  const show = () => {
    const history = roomCampaignHistory(s);
    const key = JSON.stringify([
      s.level,
      s.won,
      s.connected,
      s.member?.role,
      s.membershipDenied,
      version,
      runBlocked(s),
    ]);
    if (last === key && lastHistory === history) return;
    last = key;
    lastHistory = history;
    render(
      h(CampaignBrowser, {
        current: campaignId(s.level),
        room: s.room,
        connected: s.connected && s.member?.role !== 'viewer' && !runBlocked(s),
        completed: [...campaignIds(completed)],
        roomHistory: history,
        roomConnected: s.connected,
        records,
        projects,
        progressState,
        onChoose: (id) => chooseLevel(s, id),
        onPlayCampaign: (id, current) => playCampaignMission(s, id, current),
        onReplayCurrent: s.won ? () => simulationAction(s, 'play') : undefined,
        onRefresh: () => {
          void refresh();
          refreshRoomCredits(s);
        },
        onOpen: (room) => location.assign(roomLink(new URL(location.href), room)),
        onBackups: () => void openCampaignCheckpoints(),
        onSnapshot: () =>
          s.connected && s.member?.role !== 'viewer' && s.level === -1 && s.phase === 'edit'
            ? structuredClone(s.design)
            : undefined,
      }),
      el('campaign-browser-panel'),
    );
  };
  const refresh = campaignRefreshQueue(async () => {
    const results = await loadCampaignBrowserData();
    if (results[0].status === 'fulfilled') completed = results[0].value.map((entry) => entry.level);
    if (results[1].status === 'fulfilled') records = results[1].value;
    if (results[2].status === 'fulfilled') projects = results[2].value;
    progressState = results.some((result) => result.status === 'rejected') ? 'partial' : 'stored';
    version++;
    show();
  });
  window.addEventListener('kinetic-campaign-updated', () => void refresh());
  window.addEventListener('kinetic-room-campaign-updated', show);
  void refresh();
  // The dialog opens without a wait once the workshop is idle.
  setTimeout(() => void CampaignContent.load().catch(() => undefined), PRELOAD_DELAY);
  return show;
}
const panels = new WeakMap<EditorState, () => void>();
export const refreshMountedCampaignBrowser = (s: EditorState) => panels.get(s)?.();
export function updateCampaignBrowser(s: EditorState) {
  if (document.body.classList.contains('kinetic-focused')) return;
  let show = panels.get(s);
  if (!show) {
    show = mount(s);
    panels.set(s, show);
  }
  show();
}
