import { Color, DirectionalLight, HemisphereLight, Mesh, PlaneGeometry, ShadowMaterial, type Scene } from 'three';

/** The board centre in 3D space; the key light aims here so shadows fall the same way everywhere. */
const CENTRE = { x: 480, y: -310 };
/** Shadows land on a plane just behind the deepest part body and fulcrum stand. */
export const SHADOW_PLANE_Z = -28;

/** Consistent, readable depth cues across every GPU quality tier; one soft shadow map on High. */
export function lightWorkshop(scene: Scene) {
  scene.background = new Color('#132433');
  scene.add(new HemisphereLight('#e0efff', '#405063', 2.1));
  const key = new DirectionalLight('#fff0d3', 2.4);
  key.position.set(CENTRE.x - 350, CENTRE.y + 500, 900);
  key.target.position.set(CENTRE.x, CENTRE.y, 0);
  const camera = key.shadow.camera;
  camera.left = camera.bottom = -900;
  camera.right = camera.top = 900;
  camera.near = 10;
  camera.far = 3000;
  key.shadow.mapSize.set(512, 512);
  key.shadow.bias = -0.0005;
  scene.add(key, key.target);
  const rim = new DirectionalLight('#78bbff', 1.6);
  rim.position.set(500, -300, 200);
  scene.add(rim);
  const material = new ShadowMaterial({ color: '#04090f', opacity: 0.32, depthWrite: false });
  const catcher = new Mesh(new PlaneGeometry(2400, 1600), material);
  catcher.position.set(CENTRE.x, CENTRE.y, SHADOW_PLANE_Z);
  catcher.receiveShadow = true;
  scene.add(catcher);
  return {
    /** High casts onto real terrain; the artificial bench sheet belongs only to planar views. */
    setShadows(enabled: boolean, spatial = false) {
      key.castShadow = enabled;
      catcher.visible = enabled && !spatial;
    },
    dispose() {
      key.shadow.map?.dispose();
      catcher.geometry.dispose();
      catcher.material.dispose();
    },
  };
}
