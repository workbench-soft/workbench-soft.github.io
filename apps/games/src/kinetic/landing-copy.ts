import { defineCopy } from './i18n/define.ts';
import { landingCopyA } from './i18n/landing-a.ts';
import { landingCopyB } from './i18n/landing-b.ts';
import { landingCopyC } from './i18n/landing-c.ts';

export type LandingCopy = {
  title: string;
  lead: string;
  preview: string;
  previewAgain: string;
  previewLabel: string;
  previewDone: string;
  continueHere: string;
  continueRoom: string;
  continueMission: string;
  campaign: string;
  campaignTip: string;
  sandbox: string;
  sandboxTip: string;
  together: string;
  togetherTip: string;
  howTitle: string;
  how: readonly [string, string, string];
};

const en: LandingCopy = {
  title: 'Build machines that really move',
  lead: 'Place parts, press Run and watch real physics. Solve missions alone or with friends.',
  preview: 'Run preview',
  previewAgain: 'Run again',
  previewLabel: 'Preview: a ball rolls down a ramp and knocks over dominoes.',
  previewDone: 'The ball knocked over the dominoes.',
  continueHere: 'Continue building',
  continueRoom: 'Continue last workshop',
  continueMission: 'Continue: {title}',
  campaign: 'Campaign',
  campaignTip: '{missions} missions in {chapters} chapters',
  sandbox: 'Sandbox',
  sandboxTip: 'Free building with no goal',
  together: 'Play together',
  togetherTip: 'A private workshop with an invitation',
  howTitle: 'How to play',
  how: [
    'Open Parts and place a part on the workbench.',
    'Press Run machine to start the physics.',
    'Meet the mission goal. Reset keeps your blueprint.',
  ],
};

export const landingCopy = defineCopy('kinetic-landing', en, { ...landingCopyA, ...landingCopyB, ...landingCopyC });
