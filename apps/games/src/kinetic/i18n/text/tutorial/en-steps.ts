import type { TutorialCopy } from '../../../tutorial-copy.ts';

const steps: TutorialCopy['steps'] = {
  inventory: {
    title: 'Find your first part',
    body: 'In Parts, choose Platform. Its card shows size, purpose and available stock.',
    tip: 'Keyboard: Tab to Platform and press Enter. Sandbox stock is not a mission allowance.',
  },
  platform: {
    title: 'Place a platform',
    body: 'Click or tap the workbench to place your Platform.',
    tip: 'Keyboard: focus Place selected type at centre and press Enter.',
  },
  ball: {
    title: 'Add a ball',
    body: 'Choose Brass ball, then place it above the Platform.',
    tip: 'Keyboard: place it at centre. In the next task, move the Platform below it.',
  },
  move: {
    title: 'Move the platform',
    body: 'Choose Platform in Select a placed part. Move it below the ball.',
    tip: 'Keyboard: press Move down eight times, or add 80 to Y (px) and choose Apply position.',
  },
  rotate: {
    title: 'Give it a slope',
    body: 'Keep Platform selected and choose Rotate right for a 15° slope.',
    tip: 'Rotate left works too. The Rotation field also accepts an exact angle.',
  },
  run: {
    title: 'Run your machine',
    body: 'Choose Run machine and watch how the ball moves.',
    tip: 'The live simulation uses your saved design. Its moving poses do not replace that design.',
  },
  pause: {
    title: 'Pause and look',
    body: 'Choose Pause simulation to freeze the run.',
    tip: 'If Pause is unavailable, choose Run machine first. Resume continues the same run.',
  },
  reset: {
    title: 'Return to your design',
    body: 'Choose Reset simulation to return to editing.',
    tip: 'If you skipped running, choose Run machine first, then Reset simulation. Your design stays intact.',
  },
  connect: {
    title: 'Wire the starter motor',
    body: 'After Reset simulation, choose Manual switch in Select a placed part, then Connect selected part.',
    tip: 'Next select Switched motor wheel, then Connect to first part. The wire carries the switch signal.',
  },
  debug: {
    title: 'Find the missing signal',
    body: 'Select Manual switch. Set Initial switch state to ON, choose Apply setting, then Run machine.',
    tip: 'The motor needs both a wire and an ON signal. The task confirms when that signal reaches it.',
  },
  invite: {
    title: 'Prepare an invitation',
    body: 'Open Manage invitations, then choose Create invitation in Invitations and access.',
    tip: 'Creating the link does not send it. Choose Editor or Viewer; copying and sharing are up to you.',
  },
};
export default steps;
