import { mountLiquifyPreview } from './liquify-preview-mount.js';
import { createLiquifySessionCommands, type LiquifySessionCommands } from './liquify-session-commands.js';

type Stroke = Parameters<typeof mountLiquifyPreview>[2]['stroke'];
export type LiquifyPreviewSession = LiquifySessionCommands & { preview: HTMLCanvasElement; stroke: Stroke };

// Own the detached raster for the entire editing session, including an in-flight
// commit. A failed prepared commit remains mounted and may be retried.
export function mountLiquifySession(host: HTMLElement, session: LiquifyPreviewSession, changed: () => void) {
  const commands = createLiquifySessionCommands(
    session,
    {
      finish: () => preview.finish(),
      reset: () => preview.reset(),
      dispose: () => preview.dispose(),
    },
    () => {
      preview.refresh();
      changed();
    },
  );
  const preview = mountLiquifyPreview(host, session.preview, {
    enabled: commands.enabled,
    brush: () => commands.state.brush,
    stroke: session.stroke,
    onError: commands.report,
    onKeyboardStroke: changed,
  });
  return {
    commands,
    get view() {
      return preview.view;
    },
    get keyboardStroke() {
      return preview.keyboardStroke;
    },
    fit: preview.fit,
    zoom: preview.zoom,
    pan: preview.pan,
  };
}
