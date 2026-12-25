import { en as action } from './action-en';
import { en as dialog } from './dialog-en';
import { en as fault } from './fault-en';
import { en as file } from './file-en';
import { en as guide } from './guide-en';
import { en as inpaint } from './inpaint-en';
import { en as job } from './job-en';
import { en as keys } from './keys-en';
import { en as layer } from './layer-en';
import { en as panel } from './panel-en';
import { en as people } from './people-en';
import { en as room } from './room-en';
import { en as upscale } from './upscale-en';
import { en as versions } from './versions-en';

/** Each area holds the texts of one part of the editor. {0} and {1} stand for its names and numbers. */
export const en = {
  action,
  dialog,
  fault,
  file,
  guide,
  inpaint,
  job,
  keys,
  layer,
  panel,
  people,
  room,
  upscale,
  versions,
};

export type UiText = { [Area in keyof typeof en]: Record<keyof (typeof en)[Area], string> };
