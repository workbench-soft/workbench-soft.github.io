import { useEffect, useState } from 'preact/hooks';
import type { TutorialSession } from '../../kinetic/tutorial-session.ts';
import { landingContinue } from '../../kinetic/landing-continue.ts';
import { openRecentProjects } from '../../kinetic/recent-project-storage.ts';
import type { RecentProject } from '../../kinetic/recent-project-record.ts';
import { lastDraft, openDraft, openOnlineRoom } from '../../kinetic/local-route.ts';
import { openStarterWorkshop } from '../../kinetic/starter-launch.ts';
import { KineticLanding } from './KineticLanding.tsx';

type Props = {
  session: TutorialSession;
  busy: boolean;
  opened: boolean;
  onClose: () => void;
  onCampaign: () => void;
  onLaunch: (work: (current: () => boolean) => Promise<void>) => void;
};

/** Connects the landing to this device's saved work and to the workshop launchers. */
export function LandingSlot({ session, busy, opened, onClose, onCampaign, onLaunch }: Props) {
  const [projects, setProjects] = useState<RecentProject[]>([]);
  useEffect(() => {
    if (!opened) return;
    let active = true;
    void openRecentProjects()
      .then(async (db) => {
        try {
          const list = await db.list();
          if (active) setProjects(list);
        } finally {
          db.close();
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [opened]);
  const editor = session.editor;
  const next = landingContinue({
    current: editor.room,
    busy: editor.design.parts.length > 0 || editor.level !== -1,
    projects,
    draft: lastDraft(),
  });
  const leave = busy || !session.canLeave;
  return (
    <KineticLanding
      busy={leave}
      next={next}
      onContinue={() => {
        if (next?.kind === 'room') openOnlineRoom(next.room);
        else if (next?.kind === 'draft') openDraft(next.id);
        else onClose();
      }}
      onCampaign={onCampaign}
      onSandbox={() => onLaunch((current) => openStarterWorkshop(editor, 'blank', current))}
      onTogether={() => onLaunch((current) => openStarterWorkshop(editor, 'blank', current, true))}
    />
  );
}
