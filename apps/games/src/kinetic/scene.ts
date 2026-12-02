import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DynamicDrawUsage,
  GridHelper,
  HemisphereLight,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from 'three';
import { LIMIT, PARTS, type Kind, type Part } from '../shared/machine.ts';

export type View = { width: number; height: number; scale: number; ox: number; oy: number; yaw: number; pitch: number };
const CENTER = new Vector3(480, -310, 0);
const DISTANCE = 12000;
const CAPACITY = LIMIT + 16;

// Match the 2D editor's orthographic projection exactly, so a click hits the same physical coordinates.
export function configureCamera(camera: OrthographicCamera, view: View) {
  const { width, height, scale, ox, oy, yaw, pitch } = view;
  const x = ox / scale + 480;
  const y = oy / scale + 310;
  camera.left = -x;
  camera.right = width / scale - x;
  camera.top = y;
  camera.bottom = y - height / scale;
  camera.up.set(-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch));
  camera.position.set(
    CENTER.x - DISTANCE * Math.sin(yaw) * Math.cos(pitch),
    CENTER.y - DISTANCE * Math.sin(pitch),
    DISTANCE * Math.cos(yaw) * Math.cos(pitch),
  );
  camera.lookAt(CENTER);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

type Batch = { mesh: InstancedMesh; detail?: InstancedMesh; count: number; depth: number };

export class WorkshopScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 1, 30000);
  private readonly batches = new Map<Kind, Batch>();
  private readonly transform = new Object3D();
  private readonly tint = new Color();
  private readonly metal = new MeshStandardMaterial({ color: '#243b50', metalness: 0.3, roughness: 0.4 });
  private readonly grid = new GridHelper(16384, 512, '#365267', '#263b4d');
  private width = 0;
  private height = 0;
  private ratio = 0;
  readonly canvas: HTMLCanvasElement;

  constructor(parent: HTMLElement, onLoss: () => void) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'kinetic-3d';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.setVisible(false);
    this.canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      onLoss();
    });
    parent.prepend(this.canvas);
    this.scene.background = new Color('#132433');
    this.scene.add(new HemisphereLight('#e0efff', '#405063', 2.1));
    const key = new DirectionalLight('#fff0d3', 2.4);
    key.position.set(-350, 500, 900);
    this.scene.add(key);
    const rim = new DirectionalLight('#78bbff', 1.6);
    rim.position.set(500, -300, 200);
    this.scene.add(rim);

    this.grid.rotation.x = Math.PI / 2;
    this.grid.position.z = -40;
    this.scene.add(this.grid);

    for (const kind of Object.keys(PARTS) as Kind[]) {
      const part = PARTS[kind];
      const depth = kind === 'ball' ? part.w : 15;
      let geometry: BufferGeometry;
      if (kind === 'ball') geometry = new SphereGeometry(part.w / 2, 20, 12);
      else if (part.round) geometry = new CylinderGeometry(part.w / 2, part.w / 2, depth, 28).rotateX(Math.PI / 2);
      else geometry = new BoxGeometry(part.w, part.h, depth);
      const material = new MeshStandardMaterial({
        color: '#ffffff',
        metalness: kind === 'crate' ? 0.05 : 0.32,
        roughness: 0.42,
      });
      const mesh = this.batch(geometry, material);
      const detail =
        kind === 'wheel' || kind === 'paddle'
          ? this.batch(new BoxGeometry(part.w * 0.65, 6, 3), this.metal)
          : undefined;
      this.batches.set(kind, { mesh, detail, count: 0, depth });
    }
  }

  setVisible(visible: boolean) {
    this.canvas.hidden = !visible;
    this.canvas.style.display = visible ? 'block' : 'none';
  }

  private batch(geometry: BufferGeometry, material: MeshStandardMaterial) {
    const mesh = new InstancedMesh(geometry, material, CAPACITY);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    // Bounds vary with every frame. The workshop contains at most 240 pieces.
    mesh.frustumCulled = false;
    mesh.count = 0;
    this.scene.add(mesh);
    return mesh;
  }

  render(parts: Iterable<Part>, view: View) {
    const ratio = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(4_000_000 / (view.width * view.height)));
    if (view.width !== this.width || view.height !== this.height || ratio !== this.ratio) {
      this.width = view.width;
      this.height = view.height;
      this.ratio = ratio;
      this.renderer.setPixelRatio(ratio);
      this.renderer.setSize(this.width, this.height, false);
    }
    configureCamera(this.camera, view);
    for (const batch of this.batches.values()) batch.count = 0;
    for (const part of parts) {
      const batch = this.batches.get(part.kind);
      if (!batch || batch.count >= CAPACITY) continue;
      const index = batch.count++;
      this.transform.position.set(part.x, -part.y, part.kind === 'ball' ? 0 : -batch.depth / 2);
      this.transform.rotation.set(0, 0, -part.a);
      this.transform.updateMatrix();
      batch.mesh.setMatrixAt(index, this.transform.matrix);
      this.tint.set(part.id.startsWith('challenge-receiver') ? '#8df0ae' : PARTS[part.kind].color);
      batch.mesh.setColorAt(index, this.tint);
      if (batch.detail) {
        this.transform.position.z = 2;
        this.transform.updateMatrix();
        batch.detail.setMatrixAt(index, this.transform.matrix);
      }
    }
    for (const batch of this.batches.values()) {
      batch.mesh.count = batch.count;
      batch.mesh.instanceMatrix.needsUpdate = true;
      if (batch.mesh.instanceColor) batch.mesh.instanceColor.needsUpdate = true;
      if (batch.detail) {
        batch.detail.count = batch.count;
        batch.detail.instanceMatrix.needsUpdate = true;
      }
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    for (const { mesh, detail } of this.batches.values()) {
      mesh.geometry.dispose();
      (mesh.material as MeshStandardMaterial).dispose();
      mesh.dispose();
      detail?.geometry.dispose();
      detail?.dispose();
    }
    this.metal.dispose();
    this.grid.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}
