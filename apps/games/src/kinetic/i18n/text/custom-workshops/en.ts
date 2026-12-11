import { forms } from '../../count-text.ts';

export default {
  heading: 'Your workshops',
  intro: 'Resume a saved construction, recover a local blueprint, or build freely in the shared workshop.',
  openFree: 'Open free workshop',
  openSaved: 'Open saved blueprints',
  free: 'Free workshop',
  current: 'Current workshop',
  resume: 'Resume workshop',
  empty: 'Your saved workshop links appear here after connecting.',
  viewer: 'Read-only verified mission',
  access: 'Viewer access · Read-only mission',
  remixOf: 'Remix of revision: {id}',
  summary: forms(
    'Delivery target: ({x}, {y}). Maximum {n} second. Part budget: {budget}.',
    'Delivery target: ({x}, {y}). Maximum {n} seconds. Part budget: {budget}.',
  ),
  stock: 'Available part stock',
  askOwner:
    'Ask the owner for a player link to build a construction. Viewer access never includes the private solution.',
  close: 'Close mission viewer',
};
