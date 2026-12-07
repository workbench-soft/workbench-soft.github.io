/** Local presentation-only choices; never change physics, hit-testing or network state. */
export type RenderQuality = 'auto' | 'low' | 'medium' | 'high';
export type RenderTier = Exclude<RenderQuality, 'auto'>;
export type DeviceCapacity = { cores?: number; memory?: number };

const profiles = {
  low: { maxDpr: 1, pixelBudget: 750_000, sphereWidth: 10, sphereHeight: 8, radial: 12 },
  medium: { maxDpr: 1.25, pixelBudget: 1_600_000, sphereWidth: 14, sphereHeight: 10, radial: 20 },
  high: { maxDpr: 1.5, pixelBudget: 4_000_000, sphereWidth: 20, sphereHeight: 12, radial: 28 },
} as const;

export function isRenderQuality(value: unknown): value is RenderQuality {
  return value === 'auto' || value === 'low' || value === 'medium' || value === 'high';
}

export function qualityTier(mode: RenderQuality, capacity: DeviceCapacity = {}): RenderTier {
  if (mode !== 'auto') return mode;
  const { cores, memory } = capacity;
  if ((memory !== undefined && memory > 0 && memory <= 4) || (cores !== undefined && cores > 0 && cores <= 4))
    return 'low';
  if (memory !== undefined && memory >= 8 && cores !== undefined && cores >= 8) return 'high';
  return 'medium';
}

export function qualityProfile(tier: RenderTier) {
  return profiles[tier];
}

/** The viewport budget applies after DPR multiplication, including very large windows. */
export function pixelRatioForTier(tier: RenderTier, width: number, height: number, dpr: number) {
  const profile = profiles[tier];
  const w = Number.isFinite(width) && width > 0 ? width : 1;
  const h = Number.isFinite(height) && height > 0 ? height : 1;
  const deviceDpr = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  return Math.min(profile.maxDpr, deviceDpr, Math.sqrt(profile.pixelBudget / (w * h)));
}
