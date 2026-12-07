import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import type { CampaignRecord } from '../../kinetic/campaign-notebook.ts';
import type { Blueprint } from '../../shared/machine.ts';

export type CampaignBrowserProps = {
  current: number;
  room: string;
  connected: boolean;
  completed: number[];
  records: CampaignRecord[];
  projects: RecentProject[];
  status: string;
  onChoose: (id: number) => void;
  onOpen: (room: string) => void;
  onBackups: () => void;
  onSnapshot?: () => Blueprint | undefined;
  onRefresh: () => void;
};
