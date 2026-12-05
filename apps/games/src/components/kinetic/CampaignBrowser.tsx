import { useRef, useState } from 'preact/hooks';
import { CampaignTabs, type CampaignTab } from './CampaignTabs.tsx';
import { CuratedCampaign } from './CuratedCampaign.tsx';
import { GeneratedCampaign } from './GeneratedCampaign.tsx';
import { CustomCampaign } from './CustomCampaign.tsx';
import type { CampaignRecord } from '../../kinetic/campaign-notebook.ts';
import type { RecentProject } from '../../kinetic/recent-project-record.ts';

type Props = {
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
  onRefresh: () => void;
};
export function CampaignBrowser(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [tab, setTab] = useState<CampaignTab>('curated');
  const close = () => dialog.current?.close();
  const choose = (id: number) => {
    props.onChoose(id);
    close();
  };
  return (
    <>
      <button
        type="button"
        id="campaign-open"
        aria-haspopup="dialog"
        aria-label="Campaign map"
        title="Campaign map"
        onClick={() => {
          setOpened(true);
          props.onRefresh();
          dialog.current?.showModal();
        }}
      >
        <span class="expanded-header-label" aria-hidden="true">
          Campaign
        </span>
        <span class="compact-header-label" aria-hidden="true">
          Map
        </span>
      </button>
      <dialog onClose={() => setOpened(false)} ref={dialog} class="campaign-dialog" aria-labelledby="campaign-title">
        <div class="campaign-dialog-head">
          <h2 id="campaign-title">Choose your next invention</h2>
          <button type="button" onClick={close}>
            Close campaign
          </button>
        </div>
        <CampaignTabs selected={tab} onSelect={setTab} />
        <output class="campaign-status">{props.status}</output>
        {(['curated', 'generated', 'custom'] as const).map((panel) => (
          <div
            key={panel}
            role="tabpanel"
            id={'campaign-panel-' + panel}
            aria-labelledby={'campaign-tab-' + panel}
            hidden={panel !== tab}
          >
            {opened && panel === 'curated' && tab === panel && (
              <CuratedCampaign
                current={props.current}
                connected={props.connected}
                completed={new Set(props.completed)}
                records={props.records}
                onChoose={choose}
              />
            )}
            {opened && panel === 'generated' && tab === panel && (
              <GeneratedCampaign connected={props.connected} onChoose={choose} />
            )}
            {opened && panel === 'custom' && tab === panel && (
              <CustomCampaign
                room={props.room}
                projects={props.projects}
                connected={props.connected}
                onChoose={choose}
                onOpen={props.onOpen}
                onBackups={() => {
                  close();
                  props.onBackups();
                }}
              />
            )}
          </div>
        ))}
      </dialog>
    </>
  );
}
