import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { RecentProjects } from './RecentProjects';
import { RecentRecoverySettings } from './RecentRecoverySettings';
import { RecentPanelMessage, RecentPanelMore } from './RecentPanelControls';
import type { RecentRowsPort, RecentRowsState } from './recent-projects-types';

export function RecentBody({ store, port }: { store: StoreApi<RecentRowsState>; port: RecentRowsPort }) {
  const busy = useStore(store, (state) => state.busy);
  return (
    <>
      <RecentPanelMessage store={store} />
      <RecentProjects store={store} runAction={port.runAction} />
      <RecentPanelMore store={store} expand={port.expand} />
      <RecentRecoverySettings view={port.recovery} busy={busy} />
    </>
  );
}
