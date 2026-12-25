import { en as action } from './action-en';
import { en as file } from './file-en';
import { en as guide } from './guide-en';
import { en as layer } from './layer-en';
import { en as panel } from './panel-en';

/** Each area holds the texts of one part of the editor. {0} and {1} stand for its names and numbers. */
export const en = { action, file, guide, layer, panel };

export type UiText = { [Area in keyof typeof en]: Record<keyof (typeof en)[Area], string> };
