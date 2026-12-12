import { loadCampaignRecords } from './campaign-notebook.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { openRecentProjects } from './recent-project-storage.ts';

/** Read independently so one unavailable store cannot discard the other saved progress. */
export function loadCampaignBrowserData() {
  return Promise.allSettled([
    openPersonalProgress().then(async (db) => {
      try {
        return await db.list();
      } finally {
        db.close();
      }
    }),
    loadCampaignRecords(),
    openRecentProjects().then(async (db) => {
      try {
        return await db.list();
      } finally {
        db.close();
      }
    }),
  ]);
}
