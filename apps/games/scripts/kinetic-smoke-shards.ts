import { cableCatalogueSmoke } from './kinetic-cable-catalogue-smoke.ts';
import { campaignSessionSmoke } from './kinetic-campaign-session-smoke.ts';
import { mainMenuSmoke } from './kinetic-main-menu-smoke.ts';
import { responsiveMainMenu } from './kinetic-main-menu-responsive.ts';
import type { Browser } from 'playwright';
import { cameraSmoke } from './kinetic-camera-smoke.ts';
import { mechanicalSnapSmoke } from './kinetic-mechanical-snap-smoke.ts';
import { panelSmoke } from './kinetic-panel-smoke.ts';
import { groupSmoke } from './kinetic-group-smoke.ts';
import { historySmoke } from './kinetic-history-smoke.ts';
import { fragmentSmoke } from './kinetic-fragment-smoke.ts';
import { portSmoke } from './kinetic-port-smoke.ts';
import { mechanicalCatalogueSmoke } from './kinetic-mechanical-catalogue-smoke.ts';
import { libraryDiscoverySmoke } from './kinetic-library-discovery-smoke.ts';
import { runControlSmoke } from './kinetic-run-smoke.ts';
import { traceReplaySmoke } from './kinetic-trace-smoke.ts';
import { placementPreviewSmoke } from './kinetic-placement-preview-smoke.ts';
import { arrangeSmoke } from './kinetic-arrange-smoke.ts';
import { withSmokePages } from './kinetic-smoke-pages.ts';
import { savedGroupsSmoke } from './kinetic-saved-groups-smoke.ts';
import { collaborationShard } from './kinetic-smoke-collaboration.ts';
import { wallBoardSmoke } from './kinetic-wall-board-smoke.ts';
import { walledSmoke } from './kinetic-walled-smoke.ts';
import { mobileUxSmoke } from './kinetic-mobile-ux-smoke.ts';
import { depthSmoke } from './kinetic-depth-smoke.ts';
import { reconnectStorm } from './kinetic-reconnect-storm.ts';
import { scriptTextSmoke } from './kinetic-script-text-smoke.ts';
import { modesSmoke } from './kinetic-modes-smoke.ts';
import { drawnChuteTouch } from './kinetic-drawn-chute-touch.ts';
import { drawnChuteSmoke } from './kinetic-drawn-chute-smoke.ts';
import { walled3dSmoke } from './kinetic-walled3d-smoke.ts';
import { roomDeleteSmoke } from './kinetic-room-delete-smoke.ts';
import { saveAnnounceSmoke } from './kinetic-save-announce-smoke.ts';
import { customMissionSmoke } from './kinetic-custom-mission-smoke.ts';
import { modePanelSmoke } from './kinetic-mode-panel-smoke.ts';

type Shard = (browser: Browser, origin: string) => Promise<void>;

// CI runs each shard as its own job against its own local Worker. Collaboration
// keeps the checks that share one room; the other shards open disposable rooms.
export const smokeShards: Record<string, Shard> = {
  collaboration: collaborationShard,
  'mobile-ux': mobileUxSmoke,
  async journeys(browser, origin) {
    await modePanelSmoke(browser, origin);
    await customMissionSmoke(browser, origin);
    await scriptTextSmoke(browser, origin);
    await saveAnnounceSmoke(browser, origin);
    await roomDeleteSmoke(browser, origin);
  },
  async editor(browser, origin) {
    await withSmokePages(browser, origin, async (a, b) => {
      await traceReplaySmoke(a);
      await runControlSmoke(a);
      await placementPreviewSmoke(a);
      await portSmoke(a);
      await cameraSmoke(a, b);
      await mechanicalSnapSmoke(a, b);
      await panelSmoke(a, b);
      await groupSmoke(a, b);
    });
  },
  async authoring(browser, origin) {
    // Run startup and responsive-menu coverage first; longer editor suites follow.
    await responsiveMainMenu(browser, origin);
    await mainMenuSmoke(browser, origin);
    await withSmokePages(browser, origin, async (a) => {
      await historySmoke(a);
      await fragmentSmoke(a);
      await libraryDiscoverySmoke(a);
      await arrangeSmoke(a);
    });
    await savedGroupsSmoke(browser, origin);
    await campaignSessionSmoke(browser, origin);
  },
  async catalogue(browser, origin) {
    await withSmokePages(browser, origin, async (a, b) => {
      await mechanicalCatalogueSmoke(a);
      await cableCatalogueSmoke(a, b);
      await walledSmoke(a);
      await depthSmoke(a, b);
      await walled3dSmoke(a);
      await wallBoardSmoke(a);
      await drawnChuteSmoke(a);
    });
    await drawnChuteTouch(browser, origin);
    await modesSmoke(browser, origin);
    await reconnectStorm(origin);
  },
};
