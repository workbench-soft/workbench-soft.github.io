import { Bandage, Droplet, Fingerprint, Moon, Stamp, Sun, Waves } from 'lucide-react';

// Clone stamp moves here from Drawing; Liquify stays in the sidebar with its own preview.
export const retouchGroup = {
  name: 'retouch',
  items: [
    { id: 'smudge', icon: Fingerprint },
    { id: 'spotHealing', icon: Bandage },
    { id: 'healing', icon: Droplet },
    { id: 'clone', icon: Stamp },
    { id: 'smoothing', icon: Waves },
    { id: 'dodge', icon: Sun },
    { id: 'burn', icon: Moon },
  ],
} as const;
