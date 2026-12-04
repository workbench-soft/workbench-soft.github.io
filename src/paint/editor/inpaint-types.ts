import type { InpaintActions, InpaintFormSnapshot, InpaintFormState } from '../ui/inpaint-dialog-types';
import type { runInpaint } from '../engine/inpaint-workflow';
import type { DocumentSnapshot, Layer, Point } from './types';
export type InpaintPorts = Parameters<typeof runInpaint<Layer, DocumentSnapshot>>[1];
export type EditorInpaintForm = InpaintFormState & {
  update(patch: Partial<InpaintFormSnapshot>): void;
  setField(key: 'mode' | 'blend' | 'prompt', value: string): void;
};
export type EditorInpaintDialog = {
  isReactOwned(): boolean;
  readonly open: boolean;
  contains(target: Node | null): boolean;
  showModal(): void;
  showFloating(anchor: Point): void;
  close(): void;
  publish(target: Document, actions: InpaintActions, state: InpaintFormState, release?: () => void): void;
};
