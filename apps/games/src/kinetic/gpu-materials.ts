import { MeshStandardMaterial } from 'three';
import { MATERIAL_CLASSES, type MaterialClass } from './gpu-model-family.ts';
import { SURFACE_FINISHES as surface } from './gpu-surface-finish.ts';

type Finish = { roughness: number; metalness: number };

/** One opaque finish per class; classes the 2D painter knows reuse its exact values. */
export const FINISHES: Record<MaterialClass, Finish> = {
  wood: surface.wood,
  metal: surface.metal,
  brass: { roughness: 0.3, metalness: 0.6 },
  rubber: surface.rubber,
  glass: surface.glass,
  plastic: surface.standard,
  foam: surface.soft,
  stone: { roughness: 0.95, metalness: 0 },
  ice: { roughness: 0.12, metalness: 0.02 },
};

/** Lazily created shared materials: at most one per class plus the dark mechanism metal. */
export class MaterialLibrary {
  private readonly materials = new Map<MaterialClass, MeshStandardMaterial>();
  readonly mechanism = new MeshStandardMaterial({ color: '#243b50', metalness: 0.3, roughness: 0.4 });

  get(material: MaterialClass) {
    let shared = this.materials.get(material);
    if (!shared) {
      shared = new MeshStandardMaterial({ color: '#ffffff', ...FINISHES[material] });
      this.materials.set(material, shared);
    }
    return shared;
  }

  get size() {
    return this.materials.size + 1;
  }

  dispose() {
    for (const material of this.materials.values()) material.dispose();
    this.materials.clear();
    this.mechanism.dispose();
  }
}

export { MATERIAL_CLASSES };
