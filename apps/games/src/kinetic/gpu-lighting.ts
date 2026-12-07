import { Color, DirectionalLight, HemisphereLight, type Scene } from 'three';

/** Consistent, readable depth cues across every GPU quality tier. */
export function lightWorkshop(scene: Scene) {
  scene.background = new Color('#132433');
  scene.add(new HemisphereLight('#e0efff', '#405063', 2.1));
  const key = new DirectionalLight('#fff0d3', 2.4);
  key.position.set(-350, 500, 900);
  scene.add(key);
  const rim = new DirectionalLight('#78bbff', 1.6);
  rim.position.set(500, -300, 200);
  scene.add(rim);
}
