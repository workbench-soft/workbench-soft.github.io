export type SharedRoomDialogKind = 'share' | 'join' | 'manage' | 'recovery' | 'versions';
export const sharedRoomDialogTitles = {
  share: 'shareTitle',
  join: 'joinTitle',
  manage: 'manage',
  recovery: 'saved',
  versions: 'versionsTitle',
} as const;
export const sharedRoomDialogDescriptions = {
  share: 'shareHelp',
  join: 'joinHelp',
  manage: 'manageHelp',
  recovery: 'savedHelp',
  versions: 'versionsHelp',
} as const;
