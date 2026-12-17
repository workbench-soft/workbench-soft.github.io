import { Bandage, Droplet, Fingerprint, Moon, Stamp, Sun, Waves } from 'lucide-react';
import { en } from './retouch-copy-en';

const item = <const Id extends keyof typeof en.tools>(id: Id, icon: typeof Stamp) => ({
  id,
  label: en.tools[id][0],
  title: en.tools[id][1],
  icon,
});

// Clone stamp moves here from Drawing; Liquify stays in the sidebar with its own preview.
export const retouchGroup = {
  name: en.group,
  items: [
    item('smudge', Fingerprint),
    item('spotHealing', Bandage),
    item('healing', Droplet),
    { id: 'clone', label: 'Clone stamp', title: 'Clone stamp (C) · Alt/Option + click or Set anchor', icon: Stamp },
    item('smoothing', Waves),
    item('dodge', Sun),
    item('burn', Moon),
  ],
} as const;
