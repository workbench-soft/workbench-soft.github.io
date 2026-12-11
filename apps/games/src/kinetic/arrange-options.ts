import type { ArrangeOperation } from '../shared/machine-arrange-command.ts';
import { arrangeCopy, type ArrangeText } from './arrange-copy.ts';

type AlignOption = { id: string; readonly label: string; operation: ArrangeOperation };
const option = (id: string, key: keyof ArrangeText, operation: ArrangeOperation): AlignOption => ({
  id,
  operation,
  get label() {
    return arrangeCopy()[key];
  },
});

export const ALIGN_OPTIONS: AlignOption[] = [
  option('align-left', 'left', { t: 'align', axis: 'x', anchor: 'start' }),
  option('align-center', 'center', { t: 'align', axis: 'x', anchor: 'center' }),
  option('align-right', 'right', { t: 'align', axis: 'x', anchor: 'end' }),
  option('align-top', 'top', { t: 'align', axis: 'y', anchor: 'start' }),
  option('align-middle', 'middle', { t: 'align', axis: 'y', anchor: 'center' }),
  option('align-bottom', 'bottom', { t: 'align', axis: 'y', anchor: 'end' }),
];
