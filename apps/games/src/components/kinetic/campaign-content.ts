import { lazyContent } from './lazy-content.tsx';

export const CampaignContent = lazyContent(
  async () => (await import('./CampaignBrowserContent.tsx')).CampaignBrowserContent,
);
