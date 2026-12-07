import { GridHelper } from 'three';
import type { RenderTier } from './scene-quality.ts';

/** Retain a useful visual grid in every mode; reduce line count on weaker GPUs. */
export function createQualityGrid(tier: RenderTier) {
  const divisions = tier === 'low' ? 128 : tier === 'medium' ? 256 : 512;
  const grid = new GridHelper(16384, divisions, '#365267', '#263b4d');
  grid.rotation.x = Math.PI / 2;
  grid.position.z = -40;
  return grid;
}
