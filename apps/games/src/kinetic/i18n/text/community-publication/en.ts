import type { CommunityState } from '../../../../shared/machine-community-rules.ts';

export default {
  states: {
    pending: 'Awaiting moderator review',
    approved: 'Approved — visible in community',
    flagged: 'Hidden pending further review',
    rejected: 'Rejected — not public',
    withdrawn: 'Withdrawn — not public',
  } satisfies Record<CommunityState, string>,
  summary: 'Publish to community',
  intro: 'Only the selected immutable revision is reviewed. Private references and hints stay private.',
  check: 'Check community status',
  refresh: 'Refresh community status',
  status: 'Community status: {state}',
  private: 'Private — not submitted',
  expiry: 'Community review records expire after 30 days. Submitting again then creates a new review.',
  confirmLegend: 'Confirm public submission',
  approvalNote: 'Approval makes this exact challenge and its title and description visible to anyone.',
  consent: 'I reviewed the public text and want to submit this revision.',
  submit: 'Submit for community review',
  removeLegend: 'Remove community access',
  withdrawNote:
    'Withdrawal immediately hides this listing. Its community copy and review history are removed after 30 days. Previously downloaded challenges cannot be recalled.',
  confirmWithdraw: 'Confirm withdrawal of this listing.',
  withdraw: 'Withdraw community listing',
  checking: 'Checking community publication status…',
  updated: 'Publication status updated.',
  disabled: 'Community publication is not enabled.',
  submitting: 'Submitting revision for review…',
  received: 'Submission received. Check the current review status below.',
  withdrawing: 'Withdrawing community listing…',
  withdrawn: 'Community listing withdrawn. Your private revision is unchanged.',
};
