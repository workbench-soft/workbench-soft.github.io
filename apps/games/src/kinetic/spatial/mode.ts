import type { EditorState } from '../state.ts';

/** True while the open design is a spatial (Rapier) world rather than the planar sheet. */
export const isSpatial = (s: Pick<EditorState, 'design'>) => s.design.space === 'spatial';

/** What the planar editor hands over to the spatial editor once it has loaded. */
export type SpatialController = {
  draw(s: EditorState, now: number, reducedMotion: boolean): void;
  updatePose(s: EditorState): void;
  hide(s: EditorState): void;
  /** Puts a drawn chute down; undefined when nothing is being drawn. */
  finishDrawing(s: EditorState): boolean | undefined;
};

let controller: SpatialController | null = null;
let loading: Promise<void> | null = null;

/**
 * The spatial editor for a spatial design, or null while it loads and for planar designs.
 * It loads with Three.js on first use, so planar missions don't pay for it.
 */
export function spatialController(s: EditorState): SpatialController | null {
  if (!isSpatial(s)) {
    controller?.hide(s);
    return null;
  }
  loading ??= import('./controller.ts')
    .then(({ createController }) => {
      controller = createController(s);
      s.invalidate();
    })
    .catch(() => {
      loading = null;
    });
  return controller;
}
