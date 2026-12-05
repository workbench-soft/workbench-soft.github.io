import type { ArrangeOperation } from '../shared/machine-arrange-command.ts';
export const ALIGN_OPTIONS: { id: string; label: string; operation: ArrangeOperation }[] = [
  { id: 'align-left', label: 'Left edges', operation: { t: 'align', axis: 'x', anchor: 'start' } },
  { id: 'align-center', label: 'Horizontal centres', operation: { t: 'align', axis: 'x', anchor: 'center' } },
  { id: 'align-right', label: 'Right edges', operation: { t: 'align', axis: 'x', anchor: 'end' } },
  { id: 'align-top', label: 'Top edges', operation: { t: 'align', axis: 'y', anchor: 'start' } },
  { id: 'align-middle', label: 'Vertical centres', operation: { t: 'align', axis: 'y', anchor: 'center' } },
  { id: 'align-bottom', label: 'Bottom edges', operation: { t: 'align', axis: 'y', anchor: 'end' } },
];
