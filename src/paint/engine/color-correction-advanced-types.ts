import type { CorrectionSettings } from './color-correction-schema.js';

export const curveChannels = ['master', 'red', 'green', 'blue'] as const;
export const colorBands = ['red', 'orange', 'yellow', 'green', 'aqua', 'blue', 'purple', 'magenta'] as const;
export const gradeZones = ['shadows', 'midtones', 'highlights', 'global'] as const;

export type CurveChannel = (typeof curveChannels)[number];
export type CurvePoint = { x: number; y: number };
export type Levels = {
  inputBlack: number;
  inputWhite: number;
  gamma: number;
  outputBlack: number;
  outputWhite: number;
};
export type HslAdjustment = { hue: number; saturation: number; luminance: number };
export type GradeWheel = HslAdjustment;
export type PhotoStyle = { mode: number; amount: number; scene: number };
export type AdvancedControls = {
  photo?: PhotoStyle;
  curves: Record<CurveChannel, CurvePoint[]>;
  levels: Levels;
  mixer: Record<(typeof colorBands)[number], HslAdjustment>;
  grading: Record<(typeof gradeZones)[number], GradeWheel>;
  balance: number;
  blending: number;
};
export type AdvancedCorrectionSettings = Omit<CorrectionSettings, 'version'> & {
  version: 2;
  advanced: AdvancedControls;
};
export type CorrectionRecipe = CorrectionSettings | AdvancedCorrectionSettings;
