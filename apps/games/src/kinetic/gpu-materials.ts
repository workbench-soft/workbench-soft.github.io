import { MeshStandardMaterial } from 'three';
import { MATERIAL_CLASSES, type MaterialClass } from './gpu-model-family.ts';

type Finish = { roughness: number; metalness: number; opacity?: number };

/** One finish per material class; instance colour supplies the hue, so kinds share materials. */
export const FINISHES: Record<MaterialClass, Finish> = {
  wood: { roughness: 0.78, metalness: 0 },
  metal: { roughness: 0.34, metalness: 0.45 },
  brass: { roughness: 0.3, metalness: 0.55 },
  rubber: { roughness: 0.92, metalness: 0 },
  glass: { roughness: 0.08, metalness: 0, opacity: 0.74 },
  plastic: { roughness: 0.46, metalness: 0.05 },
  foam: { roughness: 1, metalness: 0 },
  stone: { roughness: 0.95, metalness: 0 },
  ice: { roughness: 0.12, metalness: 0, opacity: 0.84 },
};

/** Lazily created shared materials: at most one per class plus the dark mechanism metal. */
export class MaterialLibrary {
  private readonly materials = new Map<MaterialClass, MeshStandardMaterial>();
  readonly mechanism = new MeshStandardMaterial({ color: '#243b50', metalness: 0.3, roughness: 0.4 });

  get(material: MaterialClass) {
    let shared = this.materials.get(material);
    if (!shared) {
      const { roughness, metalness, opacity } = FINISHES[material];
      shared = new MeshStandardMaterial({
        color: '#ffffff',
        roughness,
        metalness,
        transparent: opacity !== undefined,
        opacity: opacity ?? 1,
      });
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
