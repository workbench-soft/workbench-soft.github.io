import type { ModeView } from '../../kinetic/mode-client.ts';
import type { ModePanelProps } from './ModePanel.tsx';
import { lazyContent } from './lazy-content.tsx';

const Panel = lazyContent(async () => (await import('./ModePanel.tsx')).ModePanel);

/** The game mode panel in a file of its own: only a connected room has a mode to show. */
export function LateModePanel({ view, ...rest }: Omit<ModePanelProps, 'view'> & { view?: ModeView }) {
  return view ? <Panel.Content view={view} {...rest} /> : null;
}
