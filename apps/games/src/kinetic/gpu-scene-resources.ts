import type { Scene } from 'three';

const owners = new WeakMap<Scene, Set<() => void>>();

/** Scene-local resource owners are released before the renderer loses its context. */
export function registerSceneResource(scene: Scene, release: () => void) {
  const releases = owners.get(scene) ?? new Set<() => void>();
  owners.set(scene, releases);
  releases.add(release);
  return () => {
    releases.delete(release);
    if (!releases.size && owners.get(scene) === releases) owners.delete(scene);
  };
}

export function disposeSceneResources(scene: Scene) {
  const releases = owners.get(scene);
  owners.delete(scene);
  for (const release of releases ?? []) release();
}
