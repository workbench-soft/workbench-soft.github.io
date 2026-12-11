import type { MachinePhase } from '../shared/machine-phase.ts';
import type { Blueprint, Kind, Part } from '../shared/machine.ts';
import type { Sample, Velocity } from './camera.ts';
import type { WorkshopScene } from './scene.ts';
import type { RenderQuality } from './scene-quality.ts';
import { SoundEffects } from './sound.ts';
import { updateFeedback } from './feedback-ui.ts';
import type { GridStep } from './grid-snap.ts';
import type { SnapshotRevision } from './revision-sync.ts';
import { sendDurable } from './outbox-ui.ts';
import { TouchGesture } from './pinch-gesture.ts';
import type { Participant } from '../shared/machine-participant.ts';
export type Tool = 'select' | 'pan' | 'link';
export type Cursor = { x: number; y: number; at: number };
export class EditorState {
  connected = false;
  localSend?: (value: object) => boolean;
  revision?: SnapshotRevision;
  activePointer: number | null = null;
  readonly touch = new TouchGesture();
  retry = 0;
  running = false;
  runControl?: { runId: string; switchRevision: number };
  phase: MachinePhase = 'edit';
  level = -1;
  won = false;
  goalProgress: number[] = [];
  signals = new Set<string>();
  readonly sound = new SoundEffects();
  orbit = false;
  quality: RenderQuality = 'auto';
  yaw = 0.32;
  pitch = 0.38;
  roll?: number;
  samples: Sample[] = [];
  velocity: Velocity = { x: 0, y: 0 };
  previousFrame = 0;
  turning: { x: number; y: number; source: 'middle' | 'control' | 'modifier'; moved: boolean } | null = null;
  heldTool: 'swap' | 'orbit' | null = null;
  design: Blueprint = { parts: [], links: [] };
  selected = '';
  readonly selectedIds = new Set<string>();
  selectedLink = '';
  placement: Kind | null = null;
  gridStep: GridStep = 0;
  mechanicalSnap = false;
  tool: Tool = 'select';
  firstLink = '';
  drag: { id: string; x: number; y: number; startX: number; startY: number; base: Part } | null = null;
  pan: { x: number; y: number } | null = null;
  ghost: { x: number; y: number } | null = null;
  lastCursor = 0;
  dirty = true;
  frameRequest: number | null = null;
  cursorExpiry: ReturnType<typeof setTimeout> | undefined;
  scene: WorkshopScene | null = null;
  scenePending = false;
  sceneUnavailable = false;
  backgroundKey = '';
  scale = 1;
  ox = 0;
  oy = 0;
  width = 1;
  height = 1;
  own = '';
  member?: Participant;
  connecting = false;
  membershipDenied = false;
  socket?: WebSocket;
  readonly backgroundCanvas = document.createElement('canvas');
  readonly backgroundContext = this.backgroundCanvas.getContext('2d');
  readonly current = new Map<string, Part>();
  readonly targets = new Map<string, Part>();
  readonly cursors = new Map<string, Cursor>();
  requestFrame?: () => void;
  constructor(
    readonly board: HTMLCanvasElement,
    readonly g: CanvasRenderingContext2D,
    readonly room: string,
  ) {}
  invalidate = () => {
    this.dirty = true;
    this.requestFrame?.();
  };
  send(value: object) {
    if (this.localSend) return this.localSend(value);
    if (!this.connected || this.socket?.readyState !== WebSocket.OPEN) {
      updateFeedback('notice', 'Connecting to the room. Please try again when connected.');
      return false;
    }
    if (this.member?.role === 'viewer' && (!('t' in value) || value.t !== 'cursor')) {
      updateFeedback('notice', 'View-only member cannot edit.');
      return false;
    }
    const queued = sendDurable(this, value);
    if (queued !== undefined) return queued;
    this.socket.send(JSON.stringify(value));
    return true;
  }
}
