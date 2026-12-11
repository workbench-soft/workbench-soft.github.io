import { forms } from '../../count-text.ts';

export default {
  checking: 'Checking nearby support positions…',
  simulating: 'Simulating your construction…',
  solved: forms('Solved locally in {n} tick!', 'Solved locally in {n} ticks!'),
  trivial: 'Invalid challenge: the starting scene already wins.',
  missed: 'Goal not reached. Adjust your construction and try again.',
  cancelled: 'Simulation cancelled. Your construction is unchanged.',
  autoSave: 'Edits are saved automatically on this device.',
  savingRecovery: 'Saving recovery…',
  recoverySaved: 'Recovery saved on this device.',
  notSaved: 'Recovery not saved. {detail}',
};
