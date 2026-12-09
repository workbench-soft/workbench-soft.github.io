export const SAVE_PART_GROUP = 'save-part-group';
export const REMOVE_PART_GROUP = 'remove-part-group';
export const PART_GROUPS_CAPABILITY = 'part-groups';
export const GROUP_NAME_LIMIT = 60;
export type PartGroup = { id: string; members: string[]; name?: string };
export type PartGroupEdit =
  | { t: typeof SAVE_PART_GROUP; group: PartGroup }
  | { t: typeof REMOVE_PART_GROUP; id: string };
