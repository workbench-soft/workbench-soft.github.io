import type { EditorState } from './state.ts';
import { readTutorialProgress, saveTutorialProgress, tutorialProgressPersistent } from './tutorial-browser-storage.ts';
import { newTutorial, nextTutorial, observeTutorial } from './tutorial-model.ts';
import type { TutorialLanguage, TutorialRecord } from './tutorial-types.ts';
import { tutorialAvailability, tutorialCanLeave, tutorialObservation } from './tutorial-observation.ts';
import { rememberTutorialLanguage, tutorialLanguage } from './tutorial-preferences.ts';
import { TUTORIAL_STEPS } from './tutorial-steps.ts';
import { tutorialRecovery } from './tutorial-guidance.ts';

export class TutorialSession {
  record?: TutorialRecord;
  saved = true;
  language: TutorialLanguage;
  availability: ReturnType<typeof tutorialAvailability> = 'offline';
  canLeave = false;
  private view = '';
  private invitation?: string;

  constructor(
    readonly editor: EditorState,
    learn: boolean,
    private readonly changed: () => void,
  ) {
    this.record = readTutorialProgress();
    this.saved = !this.record || tutorialProgressPersistent(this.record);
    this.language = this.record?.language ?? tutorialLanguage();
    if (learn && this.record?.room !== editor.room) this.persist(newTutorial(editor.room, this.language));
    else if (learn && this.record && !this.record.active) this.persist({ ...this.record, active: true });
  }

  get active() {
    return this.record?.room === this.editor.room && this.record.active;
  }

  update = (invitationRoom?: string) => {
    if (this.active && TUTORIAL_STEPS[this.record!.index] === 'invite' && invitationRoom === this.editor.room)
      this.invitation = invitationRoom;
    this.refresh();
  };

  private refresh(candidate = this.record, notify = false) {
    const old = this.record;
    const next =
      candidate?.active && candidate.room === this.editor.room
        ? observeTutorial(candidate, tutorialObservation(this.editor, this.invitation))
        : candidate;
    if (next && next !== old) this.persist(next);
    if (next?.achieved || !next?.active) this.invitation = undefined;
    const availability = tutorialAvailability(this.editor);
    const canLeave = tutorialCanLeave(this.editor);
    const s = this.editor;
    const recovery = this.active && this.record ? tutorialRecovery(s, this.record) : '';
    const view = `${s.orbit}/${s.sound.enabled}/${s.sound.status}/${s.phase}/${s.placement}/${recovery}`;
    if (
      !notify &&
      old === this.record &&
      this.availability === availability &&
      this.canLeave === canLeave &&
      this.view === view
    )
      return;
    this.availability = availability;
    this.canLeave = canLeave;
    this.view = view;
    this.changed();
  }

  private persist(record: TutorialRecord) {
    this.record = record;
    const saved = saveTutorialProgress(record);
    this.saved = saved.persistent && saved.available;
  }

  setLanguage(language: TutorialLanguage) {
    if (this.language === language) return;
    this.language = language;
    rememberTutorialLanguage(language);
    this.refresh(this.record && { ...this.record, language }, true);
  }

  advance(skip = false) {
    if (!this.active || !this.record) return;
    const next = nextTutorial(this.record, tutorialObservation(this.editor), skip);
    if (next === this.record) return;
    this.invitation = undefined;
    this.refresh(next);
  }

  resetProgress() {
    this.record = undefined;
    this.saved = true;
    this.refresh(undefined, true);
  }

  setActive(active: boolean) {
    if (!this.record || this.record.room !== this.editor.room || this.record.active === active) return;
    this.invitation = undefined;
    this.refresh({ ...this.record, active });
  }
}
