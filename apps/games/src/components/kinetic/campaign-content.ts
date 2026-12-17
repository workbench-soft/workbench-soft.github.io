import { loadMissionData } from '../../kinetic/mission-data.ts';
import { lazyContent } from './lazy-content.tsx';

export const CampaignContent = lazyContent(async () => {
  // The map lists every mission (LOAD4).
  const [content] = await Promise.all([import('./CampaignBrowserContent.tsx'), loadMissionData()]);
  return content.CampaignBrowserContent;
});
