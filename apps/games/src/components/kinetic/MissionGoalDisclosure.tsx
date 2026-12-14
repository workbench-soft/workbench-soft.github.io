import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { browserStorage } from '../../kinetic/library-preferences.ts';
import { PANEL_BREAKPOINT } from '../../kinetic/panel-model.ts';
import { missionCopy } from './mission-copy.ts';

const preference = 'kinetic.goals-collapsed.v1';

function readCollapsed() {
  const compact = typeof window !== 'undefined' && window.innerWidth <= PANEL_BREAKPOINT;
  try {
    const saved = browserStorage()?.getItem(preference);
    return saved == null ? compact : saved === 'true';
  } catch {
    return compact;
  }
}

type Props = { title: string; progress: string; children: ComponentChildren };

export function MissionGoalDisclosure({ title, progress, children }: Props) {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      browserStorage()?.setItem(preference, String(next));
    } catch {
      // The current tab can still toggle its goals when storage is unavailable.
    }
  };
  const t = missionCopy();
  return (
    <div class="objective" id="objective" data-collapsed={collapsed}>
      <div class="objective-header">
        <div>
          <strong id="objective-title">{title}</strong>
          <output id="goal-progress" lang={t.lang}>
            {progress}
          </output>
        </div>
        <button
          id="toggle-objective"
          type="button"
          aria-label={t.objective}
          aria-expanded={!collapsed}
          aria-controls="objective-details"
          lang={t.lang}
          onClick={toggle}
        >
          <span aria-hidden="true">{collapsed ? '▾' : '▴'}</span>
        </button>
      </div>
      <div id="objective-details" hidden={collapsed}>
        {children}
      </div>
    </div>
  );
}
