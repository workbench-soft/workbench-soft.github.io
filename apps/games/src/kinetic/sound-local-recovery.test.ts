import { describe, expect, it, vi } from 'vitest';
import { applyLocalRunSound } from './sound-local.ts';
import { LocalRun } from './local-run.ts';
import { localRunProject } from './local-run-test-fixture.ts';
import { captureLocalRun, restoreLocalRun } from './local-run-recovery.ts';
import { newDraft } from './local-draft-record.ts';
import { AUTHORED, authoredId } from '../shared/machine-authored.ts';
import { CURATED_PHYSICAL_MISSIONS } from '../shared/machine-curated-physical.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { applyEdit } from '../shared/machine-commands.ts';
import type { SoundEffects } from './sound.ts';
import type { EditorState } from './state.ts';

function setup() {
  const sound = {
    needsEffects: true,
    sync: vi.fn<SoundEffects['sync']>(),
    frame: vi.fn<SoundEffects['frame']>(),
    victory: vi.fn<SoundEffects['victory']>(),
  };
  const state = {
    sound,
    connected: true,
    phase: 'edit',
    won: false,
    signals: new Set<string>(),
  } as unknown as EditorState;
  return { sound, state };
}

describe('Local audio recovery', () => {
  it('keeps a reconstructed checkpoint paused and drains historical impacts', async () => {
    const { sound, state } = setup();
    const run = new LocalRun(localRunProject());
    run.play();
    for (let frame = 0; frame < 15; frame++) run.advance(100);
    run.pause();
    const restored = new LocalRun(run.draft);
    expect(await restoreLocalRun(restored, await captureLocalRun(run, 1))).toBe(true);
    expect(restored.phase).toBe('paused');
    applyLocalRunSound(state, restored);
    expect(sound.sync).toHaveBeenLastCalledWith(true, false);
    expect(sound.frame.mock.lastCall?.[0]?.impacts).toEqual([]);
    expect(sound.frame.mock.lastCall?.[1]).toBe(0);
    expect(sound.victory).not.toHaveBeenCalled();
    restored.play();
    applyLocalRunSound(state, restored);
    expect(sound.sync).toHaveBeenLastCalledWith(true, true);
    expect(sound.frame.mock.lastCall?.[0]?.impacts).toEqual([]);
  });

  it('celebrates a live earned win but keeps its restored checkpoint quiet', async () => {
    const { sound, state } = setup();
    const mission = CURATED_PHYSICAL_MISSIONS[0];
    const level = authoredId(AUTHORED.findIndex((entry) => entry.level === mission.level));
    const design = levelBlueprint(level);
    for (const part of mission.solution) expect(applyEdit(design, level, { t: 'put', part })).toBe(true);
    const draft = newDraft({ schemaVersion: 1, catalogVersion: 1, name: 'Audio win', savedAt: 1, level, design });
    const run = new LocalRun(draft);
    run.play();
    state.phase = 'running';
    for (let frame = 0; frame < 1800 && run.phase === 'running'; frame++) run.advance(1000 / 15);
    expect(run.phase).toBe('victory');
    applyLocalRunSound(state, run);
    expect(sound.sync).toHaveBeenLastCalledWith(true, false);
    expect(sound.victory).toHaveBeenCalledOnce();
    const restored = new LocalRun(draft);
    expect(await restoreLocalRun(restored, await captureLocalRun(run, 1))).toBe(true);
    state.phase = 'edit';
    state.won = false;
    applyLocalRunSound(state, restored);
    expect(sound.victory).toHaveBeenCalledOnce();
    state.phase = 'victory';
    state.won = true;
    applyLocalRunSound(state, restored);
    expect(sound.victory).toHaveBeenCalledOnce();
  });
});
