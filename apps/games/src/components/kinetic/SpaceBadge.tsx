import type { CampaignDimension } from '../../kinetic/mission-dimension.ts';

export function SpaceBadge({ dimension }: { dimension: CampaignDimension }) {
  return (
    <span class="space-badge" data-space-dimension={dimension}>
      {dimension}
    </span>
  );
}
