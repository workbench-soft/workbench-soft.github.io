import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import type { CampaignRecord } from '../../kinetic/campaign-notebook.ts';
import type { RoomCampaignHistory } from '../../kinetic/room-campaign-history.ts';
import type { Blueprint } from '../../shared/machine.ts';

export type CampaignBrowserProps = {
  current: number;
  room: string;
  connected: boolean;
  completed: number[];
  roomHistory?: RoomCampaignHistory;
  roomConnected?: boolean;
  profileEligible?: boolean;
  records: CampaignRecord[];
  projects: RecentProject[];
  progressState: 'loading' | 'stored' | 'partial';
  onChoose: (id: number) => boolean;
  onPlayCampaign: (id: number, current: () => boolean) => Promise<boolean>;
  onReplayCurrent?: () => void;
  onOpen: (room: string) => void;
  onBackups: () => void;
  onSnapshot?: () => Blueprint | undefined;
  onRefresh: () => void;
};
