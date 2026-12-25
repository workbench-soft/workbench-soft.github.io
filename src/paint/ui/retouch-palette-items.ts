import { Bandage, Droplet, Fingerprint, Moon, Spline, Stamp, Sun, Waves } from 'lucide-react';

// Clone stamp moves here from Drawing. Liquify opens the same preview as its entry in the sidebar.
export const retouchGroup = {
  name: 'retouch',
  items: [
    { id: 'smudge', icon: Fingerprint },
    { id: 'liquify', icon: Spline },
    { id: 'spotHealing', icon: Bandage },
    { id: 'healing', icon: Droplet },
    { id: 'clone', icon: Stamp },
    { id: 'smoothing', icon: Waves },
    { id: 'dodge', icon: Sun },
    { id: 'burn', icon: Moon },
  ],
} as const;
