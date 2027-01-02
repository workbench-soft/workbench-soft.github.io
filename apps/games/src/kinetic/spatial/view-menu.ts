import { chuteHeightControl, syncChuteHeight } from './chute-height-control.ts';
import type { EditorState } from '../state.ts';
import { saveSpatialView, spatialSession } from './session.ts';
import { finishSpatialPointer } from './pointer-motion.ts';
import { spatialCopy } from './spatial-copy.ts';
import { SPATIAL_VIEWS, type SpatialView } from './types.ts';

const MENU = 'spatial-view';
const CUT = 'spatial-cut';

function build(s: EditorState) {
  const copy = spatialCopy();
  const wrap = document.createElement('span');
  wrap.className = 'spatial-view-controls';
  wrap.lang = copy.lang;
  const select = document.createElement('select');
  select.id = MENU;
  select.className = 'view-options';
  select.setAttribute('aria-label', copy.viewMenu);
  select.title = copy.viewHint;
  for (const view of SPATIAL_VIEWS) select.add(new Option(copy.views[view], view));
  const cut = document.createElement('input');
  cut.id = CUT;
  cut.type = 'range';
  cut.min = '0';
  cut.max = '1';
  cut.step = '0.05';
  cut.setAttribute('aria-label', copy.depthCut);
  cut.title = copy.depthCut;
  select.addEventListener('change', () => {
    const session = spatialSession(s);
    finishSpatialPointer(s, false);
    session.view = select.value as SpatialView;
    saveSpatialView(session);
    syncSpatialViewMenu(s);
    s.invalidate();
  });
  cut.addEventListener('input', () => {
    const session = spatialSession(s);
    session.cut = Number(cut.value);
    saveSpatialView(session);
    s.invalidate();
  });
  wrap.append(select, cut, chuteHeightControl(s));
  return wrap;
}

/** Adds the view picker and the depth cut slider beside the view options, shown only for spatial designs. */
export function syncSpatialViewMenu(s: EditorState, visible = true) {
  let wrap = document.getElementById(MENU)?.parentElement;
  if (!wrap && visible) {
    wrap = build(s);
    document.getElementById('view-options')?.after(wrap);
  }
  if (!wrap) return;
  wrap.hidden = !visible;
  const session = spatialSession(s);
  (wrap.querySelector('#' + MENU) as HTMLSelectElement).value = session.view;
  const cut = wrap.querySelector<HTMLInputElement>('#' + CUT)!;
  cut.hidden = session.view === 'perspective';
  cut.value = String(session.cut);
  if (visible) syncChuteHeight(s);
}
