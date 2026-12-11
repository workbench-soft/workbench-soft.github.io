import { defineCopy } from './i18n/define.ts';
import { savedGroupsText } from './i18n/text/saved-groups.ts';

const en = {
  label: 'Saved groups',
  choose: 'Choose a group',
  group: 'Group',
  name: 'Group name (optional)',
  create: 'Group selection',
  remove: 'Ungroup',
  delete: 'Delete',
  editMember: 'Edit one member',
  unavailable: 'Grouping is available when the workshop is ready to edit.',
};
export type SavedGroupsText = Record<keyof typeof en, string>;

export const savedGroupsCopy = defineCopy('groups.saved', en, savedGroupsText);
